"use server";

import { revalidatePath } from "next/cache";

import type { PrismaClient } from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth/auth";
import { RequestError } from "@/lib/config/http-errors";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import {
  createCouponSchema,
  createPromotionSchema,
  deleteCouponSchema,
  deletePromotionSchema,
  updateCouponSchema,
  updatePromotionSchema,
  type CreateCouponInput,
  type CreatePromotionInput,
  type DeleteCouponInput,
  type DeletePromotionInput,
  type UpdateCouponInput,
  type UpdatePromotionInput,
} from "@/lib/validations/discount.validation";

const DISCOUNTS_PATH = "/dashboard/discounts";

type DiscountPrisma = Pick<
  PrismaClient,
  | "collection"
  | "promotionCategory"
  | "promotionBrand"
  | "promotionProduct"
  | "promotionCollection"
>;

function normalizeCode(code: string | undefined): string | null {
  const normalized = code?.trim().toUpperCase() ?? "";
  return normalized.length > 0 ? normalized : null;
}

function toCents(value: number | undefined): number | null {
  if (value === undefined) return null;
  return Math.round(value * 100);
}

function toDiscountStorageValue(
  type: "PERCENTAGE" | "FIXED_AMOUNT",
  value: number | undefined
): number | null {
  if (value === undefined) return null;
  return type === "PERCENTAGE" ? Math.round(value) : toCents(value);
}

function uniqueIds(ids: string[]): string[] {
  return Array.from(new Set(ids));
}

function revalidateDiscountSurfaces(): void {
  revalidatePath(DISCOUNTS_PATH);
  revalidatePath("/deals");
  revalidatePath("/", "layout");
}

async function assertCollectionIdsExist(
  prisma: Pick<PrismaClient, "collection">,
  collectionIds: string[]
): Promise<void> {
  const ids = uniqueIds(collectionIds);
  const count =
    ids.length > 0
      ? await prisma.collection.count({ where: { id: { in: ids } } })
      : 0;

  if (count !== ids.length) {
    throw new RequestError(400, "One or more collections cannot be assigned.");
  }
}

export async function createCoupon(
  params: CreateCouponInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: createCouponSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const code = normalizeCode(validated!.code);
    if (!code) throw new RequestError(400, "Coupon code is required.");

    const existing = await prisma.coupon.findUnique({ where: { code } });
    if (existing) throw new RequestError(400, "Coupon code already exists.");

    const collectionIds = uniqueIds(validated!.collectionIds);
    await assertCollectionIdsExist(prisma, collectionIds);

    await prisma.coupon.create({
      data: {
        code,
        type: validated!.type,
        valueCents: toDiscountStorageValue(validated!.type, validated!.value)!,
        minPurchaseCents: toCents(validated!.minPurchase),
        maxDiscountCents: toCents(validated!.maxDiscount),
        usageLimit: validated!.usageLimit ?? null,
        validFrom: new Date(validated!.validFrom),
        validUntil: new Date(validated!.validUntil),
        isActive: validated!.isActive,
        collections: {
          create: collectionIds.map((collectionId) => ({ collectionId })),
        },
      },
    });

    revalidateDiscountSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function updateCoupon(
  params: UpdateCouponInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: updateCouponSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const coupon = await prisma.coupon.findUnique({
      where: { id: validated!.id },
      select: { id: true },
    });

    if (!coupon) throw new RequestError(404, "Coupon not found.");

    const code = normalizeCode(validated!.code);
    if (!code) throw new RequestError(400, "Coupon code is required.");

    const codeOwner = await prisma.coupon.findUnique({ where: { code } });
    if (codeOwner && codeOwner.id !== coupon.id) {
      throw new RequestError(400, "Coupon code already exists.");
    }

    const collectionIds = uniqueIds(validated!.collectionIds);
    await assertCollectionIdsExist(prisma, collectionIds);

    await prisma.$transaction(async (tx) => {
      await tx.coupon.update({
        where: { id: coupon.id },
        data: {
          code,
          type: validated!.type,
          valueCents: toDiscountStorageValue(
            validated!.type,
            validated!.value
          )!,
          minPurchaseCents: toCents(validated!.minPurchase),
          maxDiscountCents: toCents(validated!.maxDiscount),
          usageLimit: validated!.usageLimit ?? null,
          validFrom: new Date(validated!.validFrom),
          validUntil: new Date(validated!.validUntil),
          isActive: validated!.isActive,
        },
      });

      await tx.collectionCoupon.deleteMany({
        where: { couponId: coupon.id },
      });

      if (collectionIds.length > 0) {
        await tx.collectionCoupon.createMany({
          data: collectionIds.map((collectionId) => ({
            couponId: coupon.id,
            collectionId,
          })),
        });
      }
    });

    revalidateDiscountSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function deleteCoupon(
  params: DeleteCouponInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: deleteCouponSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    await prisma.coupon.delete({ where: { id: validated!.id } });

    revalidateDiscountSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function createPromotion(
  params: CreatePromotionInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: createPromotionSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const code = normalizeCode(validated!.code);
    if (code) {
      const existing = await prisma.promotion.findUnique({ where: { code } });
      if (existing) {
        throw new RequestError(400, "Promotion code already exists.");
      }
    }

    const categoryIds = uniqueIds(validated!.categoryIds);
    const brandIds = uniqueIds(validated!.brandIds);
    const productIds = uniqueIds(validated!.productIds);
    const collectionIds = uniqueIds(validated!.collectionIds);

    const promotion = await prisma.promotion.create({
      data: {
        name: validated!.name,
        code,
        type: validated!.type,
        discountType:
          validated!.type === "FREE_SHIPPING" ? null : validated!.discountType!,
        discountValueCents:
          validated!.type === "FREE_SHIPPING"
            ? null
            : toDiscountStorageValue(
                validated!.discountType!,
                validated!.discountValue
              ),
        minPurchaseCents: toCents(validated!.minPurchase),
        maxDiscountCents: toCents(validated!.maxDiscount),
        usageLimit: validated!.usageLimit ?? null,
        validFrom: new Date(validated!.validFrom),
        validUntil: new Date(validated!.validUntil),
        isActive: validated!.isActive,
        applyToAllProducts: validated!.applyToAllProducts,
        excludeSaleItems: validated!.excludeSaleItems,
      },
    });

    await syncPromotionScopes(prisma, promotion.id, {
      categoryIds,
      brandIds,
      productIds,
      collectionIds,
    });

    revalidateDiscountSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function updatePromotion(
  params: UpdatePromotionInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: updatePromotionSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const promotion = await prisma.promotion.findUnique({
      where: { id: validated!.id },
      select: { id: true },
    });

    if (!promotion) throw new RequestError(404, "Promotion not found.");

    const code = normalizeCode(validated!.code);
    if (code) {
      const codeOwner = await prisma.promotion.findUnique({ where: { code } });
      if (codeOwner && codeOwner.id !== promotion.id) {
        throw new RequestError(400, "Promotion code already exists.");
      }
    }

    const categoryIds = uniqueIds(validated!.categoryIds);
    const brandIds = uniqueIds(validated!.brandIds);
    const productIds = uniqueIds(validated!.productIds);
    const collectionIds = uniqueIds(validated!.collectionIds);

    await prisma.$transaction(async (tx) => {
      await tx.promotion.update({
        where: { id: promotion.id },
        data: {
          name: validated!.name,
          code,
          type: validated!.type,
          discountType:
            validated!.type === "FREE_SHIPPING"
              ? null
              : validated!.discountType!,
          discountValueCents:
            validated!.type === "FREE_SHIPPING"
              ? null
              : toDiscountStorageValue(
                  validated!.discountType!,
                  validated!.discountValue
                ),
          minPurchaseCents: toCents(validated!.minPurchase),
          maxDiscountCents: toCents(validated!.maxDiscount),
          usageLimit: validated!.usageLimit ?? null,
          validFrom: new Date(validated!.validFrom),
          validUntil: new Date(validated!.validUntil),
          isActive: validated!.isActive,
          applyToAllProducts: validated!.applyToAllProducts,
          excludeSaleItems: validated!.excludeSaleItems,
        },
      });

      await syncPromotionScopes(tx, promotion.id, {
        categoryIds,
        brandIds,
        productIds,
        collectionIds,
      });
    });

    revalidateDiscountSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function deletePromotion(
  params: DeletePromotionInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: deletePromotionSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    await prisma.promotion.delete({ where: { id: validated!.id } });

    revalidateDiscountSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

async function syncPromotionScopes(
  prisma: DiscountPrisma,
  promotionId: string,
  scopes: {
    categoryIds: string[];
    brandIds: string[];
    productIds: string[];
    collectionIds: string[];
  }
): Promise<void> {
  await Promise.all([
    prisma.promotionCategory.deleteMany({ where: { promotionId } }),
    prisma.promotionBrand.deleteMany({ where: { promotionId } }),
    prisma.promotionProduct.deleteMany({ where: { promotionId } }),
    prisma.promotionCollection.deleteMany({ where: { promotionId } }),
  ]);

  await Promise.all([
    scopes.categoryIds.length > 0
      ? prisma.promotionCategory.createMany({
          data: scopes.categoryIds.map((categoryId) => ({
            promotionId,
            categoryId,
          })),
        })
      : Promise.resolve(),
    scopes.brandIds.length > 0
      ? prisma.promotionBrand.createMany({
          data: scopes.brandIds.map((brandId) => ({ promotionId, brandId })),
        })
      : Promise.resolve(),
    scopes.productIds.length > 0
      ? prisma.promotionProduct.createMany({
          data: scopes.productIds.map((productId) => ({
            promotionId,
            productId,
          })),
        })
      : Promise.resolve(),
    scopes.collectionIds.length > 0
      ? prisma.promotionCollection.createMany({
          data: scopes.collectionIds.map((collectionId) => ({
            promotionId,
            collectionId,
          })),
        })
      : Promise.resolve(),
  ]);
}
