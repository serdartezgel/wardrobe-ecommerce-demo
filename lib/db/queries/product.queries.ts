import { prisma } from "@/lib/db";
import type { ProductSearchParams } from "@/lib/search-params/product.search-params";
import { ReviewStatus, type Prisma } from "@/generated/prisma/client";

export type ProductRow = {
  id: string;
  name: string;
  slug: string;
  brandName: string;
  categoryName: string;
  categorySlug: string;
  primaryImageUrl: string | null;
  isActive: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  variantCount: number;
  totalStock: number;
  stockAlertCount: number;
  minPriceCents: number | null;
  maxPriceCents: number | null;
  createdAt: Date;
};

export type ProductKpis = {
  totalProducts: number;
  publishedProducts: number;
  draftProducts: number;
  stockAlerts: number;
};

export type ProductFormBrandOption = {
  id: string;
  name: string;
};

export type ProductFormCategoryOption = {
  id: string;
  name: string;
  slug: string;
};

export type ProductFormOptions = {
  brands: ProductFormBrandOption[];
  categories: ProductFormCategoryOption[];
};

export type ProductDetail = {
  id: string;
  name: string;
  slug: string;
  description: string;
  details: string | null;
  categoryId: string;
  brandId: string;
  isActive: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  images: {
    id: string;
    url: string;
    alt: string | null;
    displayOrder: number;
  }[];
  variants: {
    id: string;
    sku: string;
    size: string;
    color: string;
    stock: number;
    lowStockThreshold: number;
    priceCents: number;
  }[];
};

export type PublicProductDetail = {
  id: string;
  name: string;
  slug: string;
  description: string;
  details: string | null;
  brandName: string;
  brandSlug: string;
  categoryName: string;
  categorySlug: string;
  breadcrumb: {
    name: string;
    slug: string;
  }[];
  images: {
    id: string;
    url: string;
    alt: string | null;
    displayOrder: number;
  }[];
  variants: {
    id: string;
    sku: string;
    size: string;
    color: string;
    stock: number;
    lowStockThreshold: number;
    priceCents: number;
  }[];
};

export type CustomerProductState = {
  isWishlisted: boolean;
  review: {
    id: string;
    rating: number;
    body: string;
    status: ReviewStatus;
    isApproved: boolean;
  } | null;
};

export type PublicProduct = {
  id: string;
  name: string;
  slug: string;
  brandName: string;
  brandSlug: string;
  categoryName: string;
  categorySlug: string;
  imageUrl: string | null;
  minPriceCents: number | null;
  maxPriceCents: number | null;
  totalStock: number;
  lowStockCount: number;
  outOfStockCount: number;
};

export type PublicProductFilters = {
  brands: {
    name: string;
    slug: string;
  }[];
  sizes: string[];
  colors: string[];
};

export type PublicProductsResult = {
  data: PublicProduct[];
  totalItems: number;
  isNext: boolean;
};

const PUBLIC_PRODUCT_WHERE = {
  isActive: true,
  isPublished: true,
} as const;

type PublicProductRaw = NonNullable<
  Awaited<ReturnType<typeof getPublicProductBySlugRaw>>
>;

function buildBreadcrumb(category: PublicProductRaw["category"]) {
  const breadcrumb = [];

  if (category.parent?.parent) {
    breadcrumb.push({
      name: category.parent.parent.name,
      slug: category.parent.parent.slug,
    });
  }

  if (category.parent) {
    breadcrumb.push({
      name: category.parent.name,
      slug: category.parent.slug,
    });
  }

  breadcrumb.push({
    name: category.name,
    slug: category.slug,
  });

  return breadcrumb;
}

function toPublicProductDetail(
  product: PublicProductRaw
): PublicProductDetail {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    details: product.details,
    brandName: product.brand.name,
    brandSlug: product.brand.slug,
    categoryName: product.category.name,
    categorySlug: product.category.slug,
    breadcrumb: buildBreadcrumb(product.category),
    images: product.images,
    variants: product.variants,
  };
}

function toProductRow(
  product: Awaited<ReturnType<typeof getProductRowsRaw>>[number]
): ProductRow {
  const prices = product.variants.map((variant) => variant.priceCents);
  const totalStock = product.variants.reduce(
    (sum, variant) => sum + variant.stock,
    0
  );
  const stockAlertCount = product.variants.filter(
    (variant) => variant.stock <= variant.lowStockThreshold
  ).length;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    brandName: product.brand.name,
    categoryName: product.category.name,
    categorySlug: product.category.slug,
    primaryImageUrl: product.images[0]?.url ?? null,
    isActive: product.isActive,
    isPublished: product.isPublished,
    isFeatured: product.isFeatured,
    variantCount: product.variants.length,
    totalStock,
    stockAlertCount,
    minPriceCents: prices.length > 0 ? Math.min(...prices) : null,
    maxPriceCents: prices.length > 0 ? Math.max(...prices) : null,
    createdAt: product.createdAt,
  };
}

function toPublicProduct(
  product: Awaited<ReturnType<typeof getPublicProductRowsRaw>>[number]
): PublicProduct {
  const prices = product.variants.map((variant) => variant.priceCents);

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    brandName: product.brand.name,
    brandSlug: product.brand.slug,
    categoryName: product.category.name,
    categorySlug: product.category.slug,
    imageUrl: product.images[0]?.url ?? null,
    minPriceCents: prices.length > 0 ? Math.min(...prices) : null,
    maxPriceCents: prices.length > 0 ? Math.max(...prices) : null,
    totalStock: product.variants.reduce(
      (sum, variant) => sum + variant.stock,
      0
    ),
    lowStockCount: product.variants.filter(
      (variant) =>
        variant.stock > 0 && variant.stock <= variant.lowStockThreshold
    ).length,
    outOfStockCount: product.variants.filter((variant) => variant.stock === 0)
      .length,
  };
}

function buildPublicProductWhere(
  categoryIds: string[],
  params: ProductSearchParams
): Prisma.ProductWhereInput {
  const variantFilters: Prisma.ProductVariantWhereInput = {
    ...(params.size && { size: params.size }),
    ...(params.color && { color: params.color }),
    ...((params.minPrice !== null || params.maxPrice !== null) && {
      priceCents: {
        ...(params.minPrice !== null && { gte: params.minPrice }),
        ...(params.maxPrice !== null && { lte: params.maxPrice }),
      },
    }),
  };

  return {
    ...PUBLIC_PRODUCT_WHERE,
    categoryId: { in: categoryIds },
    ...(params.q.trim() && {
      OR: [
        { name: { contains: params.q.trim(), mode: "insensitive" } },
        { description: { contains: params.q.trim(), mode: "insensitive" } },
        {
          brand: {
            name: { contains: params.q.trim(), mode: "insensitive" },
          },
        },
      ],
    }),
    ...(params.brand && { brand: { slug: params.brand } }),
    ...(Object.keys(variantFilters).length > 0 && {
      variants: { some: variantFilters },
    }),
  };
}

function buildPublicProductOrderBy(
  params: ProductSearchParams
): Prisma.ProductOrderByWithRelationInput {
  const order = normalizeSortOrder(params.order);

  if (params.sort === "name") return { name: order };

  return { createdAt: order };
}

function normalizeSortOrder(order: string): Prisma.SortOrder {
  return order === "asc" ? "asc" : "desc";
}

function normalizeLimit(limit: number): number {
  if (limit === 48) return 48;
  return 24;
}

function normalizePage(page: number): number {
  return Number.isFinite(page) && page > 0 ? page : 1;
}

function getPublicProductRowsRaw(
  categoryIds: string[],
  params: ProductSearchParams,
  options: { paginate?: boolean } = { paginate: true }
) {
  const limit = normalizeLimit(params.limit);
  const page = normalizePage(params.page);
  const skip = (page - 1) * limit;
  const where = buildPublicProductWhere(categoryIds, params);

  return prisma.product.findMany({
    where,
    orderBy: buildPublicProductOrderBy(params),
    ...(options.paginate !== false && {
      skip,
      take: limit,
    }),
    select: {
      id: true,
      name: true,
      slug: true,
      brand: {
        select: {
          name: true,
          slug: true,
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
          stock: true,
          lowStockThreshold: true,
          priceCents: true,
        },
      },
    },
  });
}

function getProductRowsRaw() {
  return prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      isActive: true,
      isPublished: true,
      isFeatured: true,
      createdAt: true,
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
          stock: true,
          lowStockThreshold: true,
          priceCents: true,
        },
      },
    },
  });
}

function getPublicProductBySlugRaw(categorySlug: string, productSlug: string) {
  return prisma.product.findFirst({
    where: {
      ...PUBLIC_PRODUCT_WHERE,
      slug: productSlug,
      category: {
        slug: categorySlug,
      },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      details: true,
      brand: {
        select: {
          name: true,
          slug: true,
        },
      },
      category: {
        select: {
          name: true,
          slug: true,
          parent: {
            select: {
              name: true,
              slug: true,
              parent: {
                select: {
                  name: true,
                  slug: true,
                },
              },
            },
          },
        },
      },
      images: {
        orderBy: { displayOrder: "asc" },
        select: {
          id: true,
          url: true,
          alt: true,
          displayOrder: true,
        },
      },
      variants: {
        orderBy: [{ color: "asc" }, { size: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          sku: true,
          size: true,
          color: true,
          stock: true,
          lowStockThreshold: true,
          priceCents: true,
        },
      },
    },
  });
}

export async function getProducts(): Promise<ProductRow[]> {
  const products = await getProductRowsRaw();
  return products.map(toProductRow);
}

export async function getPublicProductBySlug(
  categorySlug: string,
  productSlug: string
): Promise<PublicProductDetail | null> {
  const product = await getPublicProductBySlugRaw(categorySlug, productSlug);
  return product ? toPublicProductDetail(product) : null;
}

export async function getCustomerProductState(
  productId: string,
  userId?: string
): Promise<CustomerProductState> {
  if (!userId) {
    return { isWishlisted: false, review: null };
  }

  const [wishlistItem, review] = await Promise.all([
    prisma.wishlistItem.findFirst({
      where: {
        productId,
        wishlist: {
          userId,
        },
      },
      select: { id: true },
    }),
    prisma.review.findFirst({
      where: {
        productId,
        userId,
      },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        rating: true,
        body: true,
        status: true,
        isApproved: true,
      },
    }),
  ]);

  return {
    isWishlisted: Boolean(wishlistItem),
    review,
  };
}

export async function getPublicProducts(
  categoryIds: string[],
  params: ProductSearchParams
): Promise<PublicProductsResult> {
  const limit = normalizeLimit(params.limit);
  const page = normalizePage(params.page);
  const skip = (page - 1) * limit;
  const where = buildPublicProductWhere(categoryIds, params);

  const [products, totalItems] = await Promise.all([
    getPublicProductRowsRaw(categoryIds, params, {
      paginate: params.sort !== "price",
    }),
    prisma.product.count({ where }),
  ]);
  const sortedProducts =
    params.sort === "price"
      ? [...products]
          .sort((a, b) => {
            const aPrices = a.variants.map((variant) => variant.priceCents);
            const bPrices = b.variants.map((variant) => variant.priceCents);
            const aPrice = aPrices.length > 0 ? Math.min(...aPrices) : 0;
            const bPrice = bPrices.length > 0 ? Math.min(...bPrices) : 0;

            return normalizeSortOrder(params.order) === "asc"
              ? aPrice - bPrice
              : bPrice - aPrice;
          })
          .slice(skip, skip + limit)
      : products;

  return {
    data: sortedProducts.map(toPublicProduct),
    totalItems,
    isNext: skip + sortedProducts.length < totalItems,
  };
}

export async function getPublicProductFilters(
  categoryIds: string[]
): Promise<PublicProductFilters> {
  const where: Prisma.ProductWhereInput = {
    ...PUBLIC_PRODUCT_WHERE,
    categoryId: { in: categoryIds },
  };

  const [brands, variants] = await Promise.all([
    prisma.brand.findMany({
      where: {
        products: {
          some: where,
        },
      },
      orderBy: { name: "asc" },
      select: {
        name: true,
        slug: true,
      },
    }),
    prisma.productVariant.findMany({
      where: {
        product: where,
      },
      orderBy: [{ size: "asc" }, { color: "asc" }],
      select: {
        size: true,
        color: true,
      },
    }),
  ]);

  return {
    brands,
    sizes: Array.from(new Set(variants.map((variant) => variant.size))).sort(),
    colors: Array.from(
      new Set(variants.map((variant) => variant.color))
    ).sort(),
  };
}

export async function getProductKpis(): Promise<ProductKpis> {
  const products = await prisma.product.findMany({
    select: {
      isPublished: true,
      variants: {
        select: {
          stock: true,
          lowStockThreshold: true,
        },
      },
    },
  });

  return products.reduce<ProductKpis>(
    (kpis, product) => ({
      totalProducts: kpis.totalProducts + 1,
      publishedProducts:
        kpis.publishedProducts + (product.isPublished ? 1 : 0),
      draftProducts: kpis.draftProducts + (product.isPublished ? 0 : 1),
      stockAlerts:
        kpis.stockAlerts +
        product.variants.filter(
          (variant) => variant.stock <= variant.lowStockThreshold
        ).length,
    }),
    {
      totalProducts: 0,
      publishedProducts: 0,
      draftProducts: 0,
      stockAlerts: 0,
    }
  );
}

export async function getProductFormOptions(): Promise<ProductFormOptions> {
  const [brands, categories] = await Promise.all([
    prisma.brand.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
      },
    }),
    prisma.category.findMany({
      where: {
        children: {
          none: {},
        },
      },
      orderBy: [{ level: "asc" }, { displayOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
      },
    }),
  ]);

  return { brands, categories };
}

export async function getProductById(
  productId: string
): Promise<ProductDetail | null> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      details: true,
      categoryId: true,
      brandId: true,
      isActive: true,
      isPublished: true,
      isFeatured: true,
      images: {
        orderBy: { displayOrder: "asc" },
        select: {
          id: true,
          url: true,
          alt: true,
          displayOrder: true,
        },
      },
      variants: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          sku: true,
          size: true,
          color: true,
          stock: true,
          lowStockThreshold: true,
          priceCents: true,
        },
      },
    },
  });

  return product;
}
