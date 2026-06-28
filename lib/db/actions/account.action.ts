"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { OrderStatus } from "@/generated/prisma/client";
import { auth, requireRole } from "@/lib/auth/auth";
import logger from "@/lib/config/logger";
import { RequestError } from "@/lib/config/http-errors";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import {
  deleteFromR2,
  getR2KeyFromPublicUrl,
  uploadToR2,
} from "@/lib/storage/r2";
import {
  addressIdSchema,
  createAddressSchema,
  customerProfileSchema,
  orderIdSchema,
  updateAddressSchema,
  wishlistProductSchema,
  type AccountOrderIdInput,
  type AddressIdInput,
  type CreateAddressInput,
  type CustomerProfileInput,
  type UpdateAddressInput,
  type WishlistProductInput,
} from "@/lib/validations/account.validation";

const ACCOUNT_PATH = "/account";

function getAvatarExtension(file: File): string {
  const extension = file.type.split("/")[1];

  if (!extension) {
    throw new RequestError(400, "Avatar file type is invalid.");
  }

  return extension === "jpeg" ? "jpg" : extension;
}

function revalidateAccountPaths(...paths: string[]): void {
  revalidatePath("/", "layout");
  for (const path of paths) {
    revalidatePath(path);
  }
}

export async function updateCustomerProfile(
  params: CustomerProfileInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: customerProfileSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "customer");

    const user = await prisma.user.findUnique({
      where: { id: session!.user.id },
      select: { id: true, image: true },
    });

    if (!user) throw new RequestError(404, "Profile not found.");

    let image = user.image;
    const previousAvatarKey = getR2KeyFromPublicUrl(user.image);
    let uploadedAvatarKey: string | null = null;

    if (validated!.avatarFile) {
      const file = validated!.avatarFile;
      const key = `avatars/${session!.user.id}-${crypto.randomUUID()}.${getAvatarExtension(
        file
      )}`;
      uploadedAvatarKey = key;
      image = await uploadToR2(
        key,
        Buffer.from(await file.arrayBuffer()),
        file.type
      );
    }

    try {
      await auth.api.updateUser({
        body: {
          name: validated!.name,
          image,
        },
        headers: await headers(),
      });
    } catch (error) {
      if (uploadedAvatarKey) {
        try {
          await deleteFromR2(uploadedAvatarKey);
        } catch (deleteError) {
          logger.error(
            { err: deleteError, key: uploadedAvatarKey },
            "Failed to delete uploaded customer avatar after profile update failure."
          );
        }
      }

      throw error;
    }

    if (
      uploadedAvatarKey &&
      previousAvatarKey &&
      previousAvatarKey !== uploadedAvatarKey
    ) {
      try {
        await deleteFromR2(previousAvatarKey);
      } catch (error) {
        logger.error(
          { err: error, key: previousAvatarKey },
          "Failed to delete previous customer avatar from R2."
        );
      }
    }

    revalidateAccountPaths(`${ACCOUNT_PATH}/profile`);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function addAddress(
  params: CreateAddressInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: createAddressSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "customer");

    const existingCount = await prisma.address.count({
      where: { userId: session!.user.id },
    });

    await prisma.address.create({
      data: {
        userId: session!.user.id,
        label: validated!.label || null,
        line1: validated!.line1,
        line2: validated!.line2 || null,
        city: validated!.city,
        state: validated!.state,
        postalCode: validated!.postalCode,
        country: validated!.country,
        isDefault: existingCount === 0,
      },
    });

    revalidateAccountPaths(`${ACCOUNT_PATH}/addresses`, "/checkout");
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function updateAddress(
  params: UpdateAddressInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: updateAddressSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "customer");

    const address = await prisma.address.findFirst({
      where: { id: validated!.id, userId: session!.user.id },
      select: { id: true },
    });

    if (!address) throw new RequestError(404, "Address not found.");

    await prisma.address.update({
      where: { id: address.id },
      data: {
        label: validated!.label || null,
        line1: validated!.line1,
        line2: validated!.line2 || null,
        city: validated!.city,
        state: validated!.state,
        postalCode: validated!.postalCode,
        country: validated!.country,
      },
    });

    revalidateAccountPaths(`${ACCOUNT_PATH}/addresses`, "/checkout");
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function deleteAddress(
  params: AddressIdInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: addressIdSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "customer");

    const address = await prisma.address.findFirst({
      where: { id: validated!.id, userId: session!.user.id },
      select: { id: true, isDefault: true },
    });

    if (!address) throw new RequestError(404, "Address not found.");

    await prisma.address.delete({ where: { id: address.id } });

    if (address.isDefault) {
      const nextAddress = await prisma.address.findFirst({
        where: { userId: session!.user.id },
        orderBy: { createdAt: "desc" },
        select: { id: true },
      });

      if (nextAddress) {
        await prisma.address.update({
          where: { id: nextAddress.id },
          data: { isDefault: true },
        });
      }
    }

    revalidateAccountPaths(`${ACCOUNT_PATH}/addresses`, "/checkout");
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function setDefaultAddress(
  params: AddressIdInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: addressIdSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "customer");

    const address = await prisma.address.findFirst({
      where: { id: validated!.id, userId: session!.user.id },
      select: { id: true },
    });

    if (!address) throw new RequestError(404, "Address not found.");

    await prisma.$transaction([
      prisma.address.updateMany({
        where: { userId: session!.user.id },
        data: { isDefault: false },
      }),
      prisma.address.update({
        where: { id: address.id },
        data: { isDefault: true },
      }),
    ]);

    revalidateAccountPaths(`${ACCOUNT_PATH}/addresses`, "/checkout");
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function requestReturn(
  params: AccountOrderIdInput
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
    requireRole(session!, "customer");

    const order = await prisma.order.findFirst({
      where: { id: validated!.id, userId: session!.user.id },
      select: { id: true, status: true },
    });

    if (!order) throw new RequestError(404, "Order not found.");

    if (order.status !== OrderStatus.DELIVERED) {
      throw new RequestError(400, "Only delivered orders can request a return.");
    }

    await prisma.order.update({
      where: { id: order.id },
      data: { status: OrderStatus.RETURN_REQUESTED },
    });

    revalidateAccountPaths(
      `${ACCOUNT_PATH}/orders`,
      `${ACCOUNT_PATH}/orders/${order.id}`
    );
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function removeFromWishlist(
  params: WishlistProductInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: wishlistProductSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "customer");

    const wishlistItem = await prisma.wishlistItem.findFirst({
      where: {
        productId: validated!.productId,
        wishlist: { userId: session!.user.id },
      },
      select: {
        id: true,
        product: {
          select: {
            slug: true,
            category: { select: { slug: true } },
          },
        },
      },
    });

    if (!wishlistItem) throw new RequestError(404, "Wishlist item not found.");

    await prisma.wishlistItem.delete({ where: { id: wishlistItem.id } });

    revalidateAccountPaths(
      `${ACCOUNT_PATH}/wishlist`,
      `/${wishlistItem.product.category.slug}/${wishlistItem.product.slug}`
    );
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}
