import { prisma } from "@/lib/db";

export type DiscountTypeValue = "PERCENTAGE" | "FIXED_AMOUNT";
export type PromotionTypeValue =
  | "PRODUCT_DISCOUNT"
  | "FREE_SHIPPING"
  | "CART_DISCOUNT";

export type CouponRow = {
  id: string;
  code: string;
  type: DiscountTypeValue;
  valueCents: number;
  minPurchaseCents: number | null;
  maxDiscountCents: number | null;
  usageLimit: number | null;
  usageCount: number;
  validFrom: Date;
  validUntil: Date;
  isActive: boolean;
  collectionIds: string[];
  collectionNames: string[];
  createdAt: Date;
};

export type PromotionRow = {
  id: string;
  name: string;
  code: string | null;
  type: PromotionTypeValue;
  discountType: DiscountTypeValue | null;
  discountValueCents: number | null;
  minPurchaseCents: number | null;
  maxDiscountCents: number | null;
  usageLimit: number | null;
  usageCount: number;
  validFrom: Date;
  validUntil: Date;
  isActive: boolean;
  applyToAllProducts: boolean;
  excludeSaleItems: boolean;
  categoryIds: string[];
  brandIds: string[];
  productIds: string[];
  collectionIds: string[];
  scopeSummary: string;
  createdAt: Date;
};

export type CouponKpis = {
  totalCoupons: number;
  activeCoupons: number;
  redeemedUses: number;
  collectionScopedCoupons: number;
};

export type PromotionKpis = {
  totalPromotions: number;
  activePromotions: number;
  upcomingPromotions: number;
  scopedPromotions: number;
};

export type DiscountOption = {
  id: string;
  name: string;
};

export type ProductDiscountOption = DiscountOption & {
  brandName: string;
  categoryName: string;
};

export type DiscountFormOptions = {
  categories: DiscountOption[];
  brands: DiscountOption[];
  products: ProductDiscountOption[];
  collections: DiscountOption[];
};

export async function getCoupons(): Promise<CouponRow[]> {
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      code: true,
      type: true,
      valueCents: true,
      minPurchaseCents: true,
      maxDiscountCents: true,
      usageLimit: true,
      usageCount: true,
      validFrom: true,
      validUntil: true,
      isActive: true,
      createdAt: true,
      collections: {
        orderBy: { collection: { name: "asc" } },
        select: {
          collectionId: true,
          collection: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  return coupons.map((coupon) => ({
    id: coupon.id,
    code: coupon.code,
    type: coupon.type,
    valueCents: coupon.valueCents,
    minPurchaseCents: coupon.minPurchaseCents,
    maxDiscountCents: coupon.maxDiscountCents,
    usageLimit: coupon.usageLimit,
    usageCount: coupon.usageCount,
    validFrom: coupon.validFrom,
    validUntil: coupon.validUntil,
    isActive: coupon.isActive,
    collectionIds: coupon.collections.map((item) => item.collectionId),
    collectionNames: coupon.collections.map((item) => item.collection.name),
    createdAt: coupon.createdAt,
  }));
}

export async function getPromotions(): Promise<PromotionRow[]> {
  const promotions = await prisma.promotion.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      code: true,
      type: true,
      discountType: true,
      discountValueCents: true,
      minPurchaseCents: true,
      maxDiscountCents: true,
      usageLimit: true,
      usageCount: true,
      validFrom: true,
      validUntil: true,
      isActive: true,
      applyToAllProducts: true,
      excludeSaleItems: true,
      createdAt: true,
      categories: { select: { categoryId: true } },
      brands: { select: { brandId: true } },
      products: { select: { productId: true } },
      collections: { select: { collectionId: true } },
      _count: {
        select: {
          categories: true,
          brands: true,
          products: true,
          collections: true,
        },
      },
    },
  });

  return promotions.map((promotion) => ({
    id: promotion.id,
    name: promotion.name,
    code: promotion.code,
    type: promotion.type,
    discountType: promotion.discountType,
    discountValueCents: promotion.discountValueCents,
    minPurchaseCents: promotion.minPurchaseCents,
    maxDiscountCents: promotion.maxDiscountCents,
    usageLimit: promotion.usageLimit,
    usageCount: promotion.usageCount,
    validFrom: promotion.validFrom,
    validUntil: promotion.validUntil,
    isActive: promotion.isActive,
    applyToAllProducts: promotion.applyToAllProducts,
    excludeSaleItems: promotion.excludeSaleItems,
    categoryIds: promotion.categories.map((item) => item.categoryId),
    brandIds: promotion.brands.map((item) => item.brandId),
    productIds: promotion.products.map((item) => item.productId),
    collectionIds: promotion.collections.map((item) => item.collectionId),
    scopeSummary: buildPromotionScopeSummary(
      promotion.applyToAllProducts,
      promotion._count
    ),
    createdAt: promotion.createdAt,
  }));
}

export async function getCouponKpis(): Promise<CouponKpis> {
  const coupons = await prisma.coupon.findMany({
    select: {
      isActive: true,
      usageCount: true,
      collections: {
        select: {
          id: true,
        },
      },
    },
  });

  return coupons.reduce<CouponKpis>(
    (kpis, coupon) => ({
      totalCoupons: kpis.totalCoupons + 1,
      activeCoupons: kpis.activeCoupons + (coupon.isActive ? 1 : 0),
      redeemedUses: kpis.redeemedUses + coupon.usageCount,
      collectionScopedCoupons:
        kpis.collectionScopedCoupons + (coupon.collections.length > 0 ? 1 : 0),
    }),
    {
      totalCoupons: 0,
      activeCoupons: 0,
      redeemedUses: 0,
      collectionScopedCoupons: 0,
    }
  );
}

export async function getPromotionKpis(): Promise<PromotionKpis> {
  const now = new Date();
  const promotions = await prisma.promotion.findMany({
    select: {
      isActive: true,
      validFrom: true,
      validUntil: true,
      applyToAllProducts: true,
      categories: { select: { id: true } },
      brands: { select: { id: true } },
      products: { select: { id: true } },
      collections: { select: { id: true } },
    },
  });

  return promotions.reduce<PromotionKpis>(
    (kpis, promotion) => {
      const isCurrent =
        promotion.isActive &&
        promotion.validFrom <= now &&
        promotion.validUntil >= now;
      const isScoped =
        promotion.applyToAllProducts ||
        promotion.categories.length > 0 ||
        promotion.brands.length > 0 ||
        promotion.products.length > 0 ||
        promotion.collections.length > 0;

      return {
        totalPromotions: kpis.totalPromotions + 1,
        activePromotions: kpis.activePromotions + (isCurrent ? 1 : 0),
        upcomingPromotions:
          kpis.upcomingPromotions + (promotion.validFrom > now ? 1 : 0),
        scopedPromotions: kpis.scopedPromotions + (isScoped ? 1 : 0),
      };
    },
    {
      totalPromotions: 0,
      activePromotions: 0,
      upcomingPromotions: 0,
      scopedPromotions: 0,
    }
  );
}

export async function getDiscountFormOptions(): Promise<DiscountFormOptions> {
  const [categories, brands, products, collections] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ level: "asc" }, { displayOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, slug: true },
    }),
    prisma.brand.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.product.findMany({
      where: { isActive: true, isPublished: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        brand: { select: { name: true } },
        category: { select: { name: true } },
      },
    }),
    prisma.collection.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return {
    categories: categories.map((category) => ({
      id: category.id,
      name: `${category.name} (${category.slug})`,
    })),
    brands,
    products: products.map((product) => ({
      id: product.id,
      name: product.name,
      brandName: product.brand.name,
      categoryName: product.category.name,
    })),
    collections,
  };
}

export async function getDiscountCollections(): Promise<DiscountOption[]> {
  return prisma.collection.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

function buildPromotionScopeSummary(
  applyToAllProducts: boolean,
  count: {
    categories: number;
    brands: number;
    products: number;
    collections: number;
  }
): string {
  if (applyToAllProducts) return "All products";

  const parts = [
    count.categories > 0 && `${count.categories} categories`,
    count.brands > 0 && `${count.brands} brands`,
    count.products > 0 && `${count.products} products`,
    count.collections > 0 && `${count.collections} collections`,
  ].filter((part): part is string => Boolean(part));

  return parts.length > 0 ? parts.join(", ") : "No scope";
}
