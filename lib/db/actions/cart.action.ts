"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/auth";
import { RequestError } from "@/lib/config/http-errors";
import { prisma as db } from "@/lib/db";
import { getCart, type CartView } from "@/lib/db/queries/cart.queries";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import {
  addToCartSchema,
  mergeGuestCartSchema,
  removeFromCartSchema,
  updateCartQuantitySchema,
  type AddToCartInput,
  type MergeGuestCartInput,
  type RemoveFromCartInput,
  type UpdateCartQuantityInput,
} from "@/lib/validations/cart.validation";

type PrismaContext = typeof db;

function revalidateCartSurfaces(): void {
  revalidatePath("/", "layout");
}

async function getPublishedVariant(prisma: PrismaContext, variantId: string) {
  return prisma.productVariant.findFirst({
    where: {
      id: variantId,
      product: {
        isActive: true,
        isPublished: true,
      },
    },
    select: {
      id: true,
      stock: true,
    },
  });
}

async function ensureCustomerCart(prisma: PrismaContext, userId: string) {
  return prisma.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
    select: { id: true },
  });
}

export async function addToCart(
  params: AddToCartInput
): Promise<ActionResponse<CartView>> {
  const actionResult = await action({
    params,
    schema: addToCartSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse<CartView>;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "customer");

    const variant = await getPublishedVariant(prisma, validated!.variantId);

    if (!variant) throw new RequestError(404, "Product variant not found.");
    if (variant.stock <= 0) throw new RequestError(400, "This item is out of stock.");

    const cart = await ensureCustomerCart(prisma, session!.user.id);
    const existing = await prisma.cartItem.findUnique({
      where: {
        cartId_variantId: {
          cartId: cart.id,
          variantId: variant.id,
        },
      },
      select: {
        id: true,
        quantity: true,
      },
    });
    const nextQuantity = (existing?.quantity ?? 0) + validated!.quantity;

    if (nextQuantity > variant.stock) {
      throw new RequestError(400, "Requested quantity exceeds available stock.");
    }

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: nextQuantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          variantId: variant.id,
          quantity: validated!.quantity,
        },
      });
    }

    revalidateCartSurfaces();
    return { success: true, data: await getCart(session!.user.id) };
  } catch (error) {
    return handleError(error) as ActionResponse<CartView>;
  }
}

export async function updateCartQuantity(
  params: UpdateCartQuantityInput
): Promise<ActionResponse<CartView>> {
  const actionResult = await action({
    params,
    schema: updateCartQuantitySchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse<CartView>;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "customer");

    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id: validated!.cartItemId,
        cart: { userId: session!.user.id },
      },
      select: {
        id: true,
        variant: {
          select: {
            stock: true,
            product: {
              select: {
                isActive: true,
                isPublished: true,
              },
            },
          },
        },
      },
    });

    if (!cartItem) throw new RequestError(404, "Cart item not found.");
    if (!cartItem.variant.product.isActive || !cartItem.variant.product.isPublished) {
      throw new RequestError(400, "This item is no longer available.");
    }
    if (validated!.quantity > cartItem.variant.stock) {
      throw new RequestError(400, "Requested quantity exceeds available stock.");
    }

    await prisma.cartItem.update({
      where: { id: cartItem.id },
      data: { quantity: validated!.quantity },
    });

    revalidateCartSurfaces();
    return { success: true, data: await getCart(session!.user.id) };
  } catch (error) {
    return handleError(error) as ActionResponse<CartView>;
  }
}

export async function removeFromCart(
  params: RemoveFromCartInput
): Promise<ActionResponse<CartView>> {
  const actionResult = await action({
    params,
    schema: removeFromCartSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse<CartView>;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "customer");

    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id: validated!.cartItemId,
        cart: { userId: session!.user.id },
      },
      select: { id: true },
    });

    if (!cartItem) throw new RequestError(404, "Cart item not found.");

    await prisma.cartItem.delete({ where: { id: cartItem.id } });

    revalidateCartSurfaces();
    return { success: true, data: await getCart(session!.user.id) };
  } catch (error) {
    return handleError(error) as ActionResponse<CartView>;
  }
}

export async function mergeGuestCart(
  params: MergeGuestCartInput
): Promise<ActionResponse<CartView>> {
  const actionResult = await action({
    params,
    schema: mergeGuestCartSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse<CartView>;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "customer");

    if (validated!.items.length === 0) {
      return { success: true, data: await getCart(session!.user.id) };
    }

    const mergedQuantities = new Map<string, number>();

    for (const item of validated!.items) {
      mergedQuantities.set(
        item.variantId,
        Math.min(99, (mergedQuantities.get(item.variantId) ?? 0) + item.quantity)
      );
    }

    await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.upsert({
        where: { userId: session!.user.id },
        create: { userId: session!.user.id },
        update: {},
        select: { id: true },
      });

      for (const [variantId, quantity] of mergedQuantities) {
        const variant = await tx.productVariant.findFirst({
          where: {
            id: variantId,
            product: {
              isActive: true,
              isPublished: true,
            },
          },
          select: {
            id: true,
            stock: true,
          },
        });

        if (!variant || variant.stock <= 0) continue;

        const existing = await tx.cartItem.findUnique({
          where: {
            cartId_variantId: {
              cartId: cart.id,
              variantId: variant.id,
            },
          },
          select: {
            id: true,
            quantity: true,
          },
        });
        const nextQuantity = Math.min(
          99,
          variant.stock,
          (existing?.quantity ?? 0) + quantity
        );

        if (existing) {
          await tx.cartItem.update({
            where: { id: existing.id },
            data: { quantity: nextQuantity },
          });
        } else {
          await tx.cartItem.create({
            data: {
              cartId: cart.id,
              variantId: variant.id,
              quantity: Math.min(quantity, nextQuantity),
            },
          });
        }
      }
    });

    revalidateCartSurfaces();
    return { success: true, data: await getCart(session!.user.id) };
  } catch (error) {
    return handleError(error) as ActionResponse<CartView>;
  }
}
