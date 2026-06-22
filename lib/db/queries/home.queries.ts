import { prisma } from "@/lib/db";

export type HomeDeal = {
  label: string;
  title: string;
  description: string;
  href: string;
  badge: string;
};

export type HomeProduct = {
  id: string;
  name: string;
  slug: string;
  brandName: string;
  categoryName: string;
  categorySlug: string;
  imageUrl: string | null;
  minPriceCents: number | null;
  maxPriceCents: number | null;
  totalStock: number;
  soldQuantity: number;
};

export type HomeCategory = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  productCount: number;
};

export type HomeCollection = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  productCount: number;
};

export type HomepageData = {
  deal: HomeDeal | null;
  trendingProducts: HomeProduct[];
  popularCategories: HomeCategory[];
  featuredCollections: HomeCollection[];
  featuredProducts: HomeProduct[];
  newArrivals: HomeProduct[];
};

const PUBLIC_PRODUCT_WHERE = {
  isActive: true,
  isPublished: true,
} as const;

export async function getHomepageData(): Promise<HomepageData> {
  const [
    deal,
    trendingProducts,
    popularCategories,
    featuredCollections,
    featuredProducts,
    newArrivals,
  ] = await Promise.all([
    getHomepageDeal(),
    getTrendingProducts(),
    getPopularCategories(),
    getFeaturedCollections(),
    getFeaturedProducts(),
    getNewArrivals(),
  ]);

  return {
    deal,
    trendingProducts,
    popularCategories,
    featuredCollections,
    featuredProducts,
    newArrivals,
  };
}

async function getHomepageDeal(): Promise<HomeDeal | null> {
  const now = new Date();

  const promotion = await prisma.promotion.findFirst({
    where: {
      isActive: true,
      validFrom: { lte: now },
      validUntil: { gte: now },
    },
    orderBy: [{ validUntil: "asc" }, { createdAt: "desc" }],
    select: {
      name: true,
      code: true,
      type: true,
      discountType: true,
      discountValueCents: true,
      maxDiscountCents: true,
      minPurchaseCents: true,
    },
  });

  if (promotion) {
    return {
      label: "Latest Deal",
      title: promotion.name,
      description: buildPromotionDescription(promotion),
      href: "/deals",
      badge: promotion.code ? `Code ${promotion.code}` : "Automatic",
    };
  }

  const coupon = await prisma.coupon.findFirst({
    where: {
      isActive: true,
      validFrom: { lte: now },
      validUntil: { gte: now },
    },
    orderBy: [{ validUntil: "asc" }, { createdAt: "desc" }],
    select: {
      code: true,
      type: true,
      valueCents: true,
      minPurchaseCents: true,
      maxDiscountCents: true,
    },
  });

  if (!coupon) return null;

  return {
    label: "Latest Deal",
    title: `${formatDiscountValue(coupon.type, coupon.valueCents)} off with ${coupon.code}`,
    description: buildCouponDescription(coupon),
    href: "/deals",
    badge: `Code ${coupon.code}`,
  };
}

async function getTrendingProducts(): Promise<HomeProduct[]> {
  const orderedItems = await prisma.orderItem.groupBy({
    by: ["variantId"],
    where: {
      variantId: { not: null },
      order: {
        status: {
          in: ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"],
        },
      },
    },
    _sum: {
      quantity: true,
    },
    orderBy: {
      _sum: {
        quantity: "desc",
      },
    },
    take: 24,
  });

  const variantIds = orderedItems
    .map((item) => item.variantId)
    .filter((id): id is string => Boolean(id));

  if (variantIds.length === 0) {
    return getFeaturedProducts();
  }

  const variants = await prisma.productVariant.findMany({
    where: {
      id: { in: variantIds },
      product: PUBLIC_PRODUCT_WHERE,
    },
    select: {
      id: true,
      product: {
        select: productSelect,
      },
    },
  });

  const soldByVariant = new Map(
    orderedItems.map((item) => [item.variantId, item._sum.quantity ?? 0])
  );
  const productMap = new Map<string, HomeProduct>();

  variants.forEach((variant) => {
    const soldQuantity = soldByVariant.get(variant.id) ?? 0;
    const existing = productMap.get(variant.product.id);
    const product = toHomeProduct(variant.product, soldQuantity);

    if (existing) {
      productMap.set(variant.product.id, {
        ...existing,
        soldQuantity: existing.soldQuantity + soldQuantity,
      });
      return;
    }

    productMap.set(variant.product.id, product);
  });

  return [...productMap.values()]
    .sort((a, b) => b.soldQuantity - a.soldQuantity)
    .slice(0, 8);
}

async function getPopularCategories(): Promise<HomeCategory[]> {
  const categories = await prisma.category.findMany({
    where: {
      parentId: null,
    },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    take: 4,
    select: {
      id: true,
      name: true,
      slug: true,
      imageUrl: true,
      _count: {
        select: {
          products: {
            where: PUBLIC_PRODUCT_WHERE,
          },
        },
      },
    },
  });

  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    imageUrl: category.imageUrl,
    productCount: category._count.products,
  }));
}

async function getFeaturedCollections(): Promise<HomeCollection[]> {
  const collections = await prisma.collection.findMany({
    where: {
      isActive: true,
      products: {
        some: {
          product: PUBLIC_PRODUCT_WHERE,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 8,
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      coverImageUrl: true,
      _count: {
        select: {
          products: {
            where: {
              product: PUBLIC_PRODUCT_WHERE,
            },
          },
        },
      },
    },
  });

  return collections.map((collection) => ({
    id: collection.id,
    name: collection.name,
    slug: collection.slug,
    description: collection.description,
    coverImageUrl: collection.coverImageUrl,
    productCount: collection._count.products,
  }));
}

async function getFeaturedProducts(): Promise<HomeProduct[]> {
  const products = await prisma.product.findMany({
    where: {
      ...PUBLIC_PRODUCT_WHERE,
      isFeatured: true,
    },
    orderBy: { createdAt: "desc" },
    take: 8,
    select: productSelect,
  });

  if (products.length > 0) {
    return products.map((product) => toHomeProduct(product, 0));
  }

  return getNewArrivals();
}

async function getNewArrivals(): Promise<HomeProduct[]> {
  const products = await prisma.product.findMany({
    where: PUBLIC_PRODUCT_WHERE,
    orderBy: { createdAt: "desc" },
    take: 8,
    select: productSelect,
  });

  return products.map((product) => toHomeProduct(product, 0));
}

const productSelect = {
  id: true,
  name: true,
  slug: true,
  brand: {
    select: {
      name: true,
    },
  },
  category: {
    select: {
      name: true,
      slug: true,
    },
  },
  images: {
    orderBy: { displayOrder: "asc" },
    take: 1,
    select: {
      url: true,
    },
  },
  variants: {
    select: {
      priceCents: true,
      stock: true,
    },
  },
} as const;

type ProductForHome = {
  id: string;
  name: string;
  slug: string;
  brand: {
    name: string;
  };
  category: {
    name: string;
    slug: string;
  };
  images: {
    url: string;
  }[];
  variants: {
    priceCents: number;
    stock: number;
  }[];
};

function toHomeProduct(
  product: ProductForHome,
  soldQuantity: number
): HomeProduct {
  const prices = product.variants.map((variant) => variant.priceCents);

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    brandName: product.brand.name,
    categoryName: product.category.name,
    categorySlug: product.category.slug,
    imageUrl: product.images[0]?.url ?? null,
    minPriceCents: prices.length > 0 ? Math.min(...prices) : null,
    maxPriceCents: prices.length > 0 ? Math.max(...prices) : null,
    totalStock: product.variants.reduce(
      (sum, variant) => sum + variant.stock,
      0
    ),
    soldQuantity,
  };
}

function buildPromotionDescription(promotion: {
  type: string;
  discountType: string | null;
  discountValueCents: number | null;
  maxDiscountCents: number | null;
  minPurchaseCents: number | null;
}): string {
  if (promotion.type === "FREE_SHIPPING") {
    return promotion.minPurchaseCents
      ? `Free shipping on qualifying orders over ${formatMoney(promotion.minPurchaseCents)}.`
      : "Free shipping on qualifying orders for a limited time.";
  }

  if (promotion.discountType && promotion.discountValueCents) {
    const value = formatDiscountValue(
      promotion.discountType,
      promotion.discountValueCents
    );
    const minimum = promotion.minPurchaseCents
      ? ` on orders over ${formatMoney(promotion.minPurchaseCents)}`
      : "";
    const cap = promotion.maxDiscountCents
      ? ` Max discount ${formatMoney(promotion.maxDiscountCents)}.`
      : "";

    return `${value} off${minimum}.${cap}`;
  }

  return "Limited-time savings on selected products and collections.";
}

function buildCouponDescription(coupon: {
  type: string;
  valueCents: number;
  minPurchaseCents: number | null;
  maxDiscountCents: number | null;
}): string {
  const minimum = coupon.minPurchaseCents
    ? ` on orders over ${formatMoney(coupon.minPurchaseCents)}`
    : "";
  const cap = coupon.maxDiscountCents
    ? ` Max discount ${formatMoney(coupon.maxDiscountCents)}.`
    : "";

  return `${formatDiscountValue(coupon.type, coupon.valueCents)} off${minimum}.${cap}`;
}

function formatDiscountValue(type: string, valueCents: number): string {
  if (type === "PERCENTAGE") return `${valueCents}%`;
  return formatMoney(valueCents);
}

function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
