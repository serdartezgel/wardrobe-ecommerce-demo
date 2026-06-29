"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/auth";
import { RequestError } from "@/lib/config/http-errors";
import {
  sendOrderShippedEmail,
  sendReturnUpdateEmail,
} from "@/lib/email/order-notifications";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import { createAuditLog } from "@/lib/utils/audit";
import type { OrderStatusValue } from "@/lib/utils/order-status";
import {
  orderIdSchema,
  updateOrderStatusSchema,
  type OrderIdInput,
  type UpdateOrderStatusInput,
} from "@/lib/validations/order.validation";

const ORDERS_PATH = "/dashboard/orders";

const allowedTransitions: Partial<Record<OrderStatusValue, OrderStatusValue[]>> = {
  PENDING: ["CONFIRMED"],
  CONFIRMED: ["PROCESSING"],
  PROCESSING: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
  RETURN_REQUESTED: ["RETURN_APPROVED", "RETURN_REJECTED"],
};

function revalidateOrderSurfaces(orderId: string): void {
  revalidatePath(ORDERS_PATH);
  revalidatePath(`${ORDERS_PATH}/${orderId}`);
}

function assertTransitionAllowed(
  currentStatus: OrderStatusValue,
  nextStatus: OrderStatusValue
): void {
  const validNextStatuses = allowedTransitions[currentStatus] ?? [];

  if (!validNextStatuses.includes(nextStatus)) {
    throw new RequestError(400, "This order cannot move to that status.");
  }
}

export async function updateOrderStatus(
  params: UpdateOrderStatusInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: updateOrderStatusSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const order = await prisma.order.findUnique({
      where: { id: validated!.id },
      select: { id: true, status: true },
    });

    if (!order) throw new RequestError(404, "Order not found.");

    assertTransitionAllowed(order.status, validated!.status);

    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: { status: validated!.status },
      });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "UPDATE_ORDER_STATUS",
        entityType: "Order",
        entityId: order.id,
        before: { id: order.id, status: order.status },
        after: { id: order.id, status: validated!.status },
      });
    });

    revalidateOrderSurfaces(order.id);

    if (validated!.status === "SHIPPED") {
      await sendOrderShippedEmail(order.id);
    }

    if (
      validated!.status === "RETURN_APPROVED" ||
      validated!.status === "RETURN_REJECTED"
    ) {
      await sendReturnUpdateEmail(order.id, validated!.status);
    }

    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function approveReturn(
  params: OrderIdInput
): Promise<ActionResponse> {
  return updateOrderStatus({
    id: params.id,
    status: "RETURN_APPROVED",
  });
}

export async function rejectReturn(
  params: OrderIdInput
): Promise<ActionResponse> {
  return updateOrderStatus({
    id: params.id,
    status: "RETURN_REJECTED",
  });
}

export async function forceCancelOrder(
  params: OrderIdInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: orderIdSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin");

    const order = await prisma.order.findUnique({
      where: { id: validated!.id },
      select: { id: true, status: true },
    });

    if (!order) throw new RequestError(404, "Order not found.");

    const terminalStatuses: OrderStatusValue[] = [
      "DELIVERED",
      "CANCELLED",
      "RETURN_APPROVED",
      "RETURN_REJECTED",
      "REFUNDED",
    ];

    if (terminalStatuses.includes(order.status)) {
      throw new RequestError(400, "This order can no longer be cancelled.");
    }

    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: { status: "CANCELLED" },
      });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "FORCE_CANCEL_ORDER",
        entityType: "Order",
        entityId: order.id,
        before: { id: order.id, status: order.status },
        after: { id: order.id, status: "CANCELLED" },
      });
    });

    revalidateOrderSurfaces(order.id);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}
