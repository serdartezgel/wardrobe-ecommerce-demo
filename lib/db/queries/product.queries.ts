import { prisma } from "@/lib/db";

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

export async function getProducts(): Promise<ProductRow[]> {
  const products = await getProductRowsRaw();
  return products.map(toProductRow);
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
