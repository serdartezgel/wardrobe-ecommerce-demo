import { prisma } from "@/lib/db";
import type { PublicProduct } from "@/lib/db/queries/product.queries";
import type { SearchSearchParams } from "@/lib/search-params/search.search-params";
import type { Prisma } from "@/generated/prisma/client";

export type SearchProductsResult = {
  data: PublicProduct[];
  totalItems: number;
  isNext: boolean;
};

export type GlobalSearchSuggestion = {
  id: string;
  name: string;
  slug: string;
  brandName: string;
  categorySlug: string;
  imageUrl: string | null;
  minPriceCents: number | null;
};

export type SearchProductFilters = {
  brands: {
    name: string;
    slug: string;
  }[];
  sizes: string[];
  colors: string[];
};

const PUBLIC_PRODUCT_WHERE = {
  isActive: true,
  isPublished: true,
} as const;

function normalizeLimit(limit: number): number {
  if (limit === 48) return 48;
  return 24;
}

function normalizePage(page: number): number {
  return Number.isFinite(page) && page > 0 ? page : 1;
}

function normalizeSortOrder(order: string): Prisma.SortOrder {
  return order === "asc" ? "asc" : "desc";
}

function buildSearchProductWhere(
  params: SearchSearchParams
): Prisma.ProductWhereInput {
  const query = params.q.trim();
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
    ...(query && {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
        { brand: { name: { contains: query, mode: "insensitive" } } },
      ],
    }),
    ...(params.brand && { brand: { slug: params.brand } }),
    ...(Object.keys(variantFilters).length > 0 && {
      variants: { some: variantFilters },
    }),
  };
}

function buildSearchProductOrderBy(
  params: SearchSearchParams
): Prisma.ProductOrderByWithRelationInput {
  const order = normalizeSortOrder(params.order);

  if (params.sort === "name") return { name: order };

  return { createdAt: order };
}

function getSearchProductRowsRaw(
  params: SearchSearchParams,
  options: { paginate?: boolean } = { paginate: true }
) {
  const limit = normalizeLimit(params.limit);
  const page = normalizePage(params.page);
  const skip = (page - 1) * limit;

  return prisma.product.findMany({
    where: buildSearchProductWhere(params),
    orderBy: buildSearchProductOrderBy(params),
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

function toPublicProduct(
  product: Awaited<ReturnType<typeof getSearchProductRowsRaw>>[number]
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

function toSuggestion(
  product: Awaited<ReturnType<typeof getSearchProductRowsRaw>>[number]
): GlobalSearchSuggestion {
  const prices = product.variants.map((variant) => variant.priceCents);

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    brandName: product.brand.name,
    categorySlug: product.category.slug,
    imageUrl: product.images[0]?.url ?? null,
    minPriceCents: prices.length > 0 ? Math.min(...prices) : null,
  };
}

function scoreSuggestion(product: GlobalSearchSuggestion, query: string): number {
  const normalizedQuery = query.toLowerCase();
  const name = product.name.toLowerCase();
  const brand = product.brandName.toLowerCase();

  if (name === normalizedQuery) return 0;
  if (name.startsWith(normalizedQuery)) return 1;
  if (brand.startsWith(normalizedQuery)) return 2;
  if (name.includes(normalizedQuery)) return 3;
  if (brand.includes(normalizedQuery)) return 4;
  return 5;
}

export async function searchProducts(
  params: SearchSearchParams
): Promise<SearchProductsResult> {
  const limit = normalizeLimit(params.limit);
  const page = normalizePage(params.page);
  const skip = (page - 1) * limit;
  const where = buildSearchProductWhere(params);

  const [products, totalItems] = await Promise.all([
    getSearchProductRowsRaw(params, {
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

export async function getSearchProductFilters(): Promise<SearchProductFilters> {
  const where: Prisma.ProductWhereInput = PUBLIC_PRODUCT_WHERE;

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

export async function getGlobalSearchSuggestions(
  query: string
): Promise<GlobalSearchSuggestion[]> {
  const trimmedQuery = query.trim();

  if (!trimmedQuery) return [];

  const products = await getSearchProductRowsRaw(
    {
      q: trimmedQuery,
      page: 1,
      limit: 24,
      sort: "createdAt",
      order: "desc",
      brand: null,
      size: null,
      color: null,
      minPrice: null,
      maxPrice: null,
    },
    { paginate: false }
  );

  return products
    .map(toSuggestion)
    .sort((a, b) => scoreSuggestion(a, trimmedQuery) - scoreSuggestion(b, trimmedQuery))
    .slice(0, 5);
}
