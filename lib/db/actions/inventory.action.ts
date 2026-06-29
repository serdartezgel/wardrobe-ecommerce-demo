"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/auth";
import { RequestError } from "@/lib/config/http-errors";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import { createAuditLog } from "@/lib/utils/audit";
import {
  adjustStockSchema,
  type AdjustStockInput,
} from "@/lib/validations/inventory.validation";

const INVENTORY_PATH = "/dashboard/inventory";

export async function adjustStock(
  params: AdjustStockInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: adjustStockSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const variant = await prisma.productVariant.findUnique({
      where: { id: validated!.variantId },
      select: {
        id: true,
        productId: true,
        sku: true,
        stock: true,
      },
    });

    if (!variant) throw new RequestError(404, "Variant not found.");

    await prisma.$transaction(async (tx) => {
      await tx.productVariant.update({
        where: { id: variant.id },
        data: {
          stock: validated!.stock,
        },
      });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "ADJUST_STOCK",
        entityType: "ProductVariant",
        entityId: variant.id,
        before: {
          id: variant.id,
          sku: variant.sku,
          stock: variant.stock,
        },
        after: {
          id: variant.id,
          sku: variant.sku,
          stock: validated!.stock,
        },
      });
    });

    revalidatePath(INVENTORY_PATH);
    revalidatePath("/dashboard/products");
    revalidatePath(`/dashboard/products/${variant.productId}`);
    revalidatePath("/", "layout");

    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}
