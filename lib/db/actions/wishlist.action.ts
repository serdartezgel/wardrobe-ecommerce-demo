"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/auth";
import { RequestError } from "@/lib/config/http-errors";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import {
  toggleWishlistSchema,
  type ToggleWishlistInput,
} from "@/lib/validations/wishlist.validation";

export async function toggleWishlist(
  params: ToggleWishlistInput
): Promise<ActionResponse<{ isWishlisted: boolean }>> {
  const actionResult = await action({
    params,
    schema: toggleWishlistSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse<{
      isWishlisted: boolean;
    }>;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "customer");

    const product = await prisma.product.findFirst({
      where: {
        id: validated!.productId,
        isActive: true,
        isPublished: true,
      },
      select: {
        id: true,
        slug: true,
        category: { select: { slug: true } },
      },
    });

    if (!product) throw new RequestError(404, "Product not found.");

    const wishlist = await prisma.wishlist.upsert({
      where: { userId: session!.user.id },
      create: { userId: session!.user.id },
      update: {},
      select: { id: true },
    });

    const existing = await prisma.wishlistItem.findUnique({
      where: {
        wishlistId_productId: {
          wishlistId: wishlist.id,
          productId: product.id,
        },
      },
      select: { id: true },
    });

    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      revalidatePath(`/${product.category.slug}/${product.slug}`);
      return { success: true, data: { isWishlisted: false } };
    }

    await prisma.wishlistItem.create({
      data: {
        wishlistId: wishlist.id,
        productId: product.id,
      },
    });

    revalidatePath(`/${product.category.slug}/${product.slug}`);
    return { success: true, data: { isWishlisted: true } };
  } catch (error) {
    return handleError(error) as ActionResponse<{ isWishlisted: boolean }>;
  }
}
