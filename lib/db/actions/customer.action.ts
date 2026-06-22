"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/auth";
import { RequestError } from "@/lib/config/http-errors";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import {
  customerIdSchema,
  type CustomerIdInput,
} from "@/lib/validations/customer.validation";

const CUSTOMERS_PATH = "/dashboard/customers";

function revalidateCustomerSurfaces(customerId: string): void {
  revalidatePath(CUSTOMERS_PATH);
  revalidatePath(`${CUSTOMERS_PATH}/${customerId}`);
}

async function updateCustomerSuspension(
  params: CustomerIdInput,
  isSuspended: boolean
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: customerIdSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin");

    const customer = await prisma.user.findFirst({
      where: { id: validated!.id, role: "customer" },
      select: { id: true, isSuspended: true },
    });

    if (!customer) throw new RequestError(404, "Customer not found.");

    if (customer.isSuspended === isSuspended) {
      return { success: true, data: null };
    }

    await prisma.user.update({
      where: { id: customer.id },
      data: { isSuspended },
    });

    revalidateCustomerSurfaces(customer.id);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function suspendCustomer(
  params: CustomerIdInput
): Promise<ActionResponse> {
  return updateCustomerSuspension(params, true);
}

export async function reactivateCustomer(
  params: CustomerIdInput
): Promise<ActionResponse> {
  return updateCustomerSuspension(params, false);
}

export async function deleteCustomer(
  params: CustomerIdInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: customerIdSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin");

    const customer = await prisma.user.findFirst({
      where: { id: validated!.id, role: "customer" },
      select: {
        id: true,
        _count: {
          select: {
            orders: true,
          },
        },
      },
    });

    if (!customer) throw new RequestError(404, "Customer not found.");

    if (customer._count.orders > 0) {
      throw new RequestError(
        400,
        "Customers with order history cannot be deleted. Suspend the account instead."
      );
    }

    await prisma.user.delete({
      where: { id: customer.id },
    });

    revalidatePath(CUSTOMERS_PATH);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}
