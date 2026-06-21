import { prisma } from "@/lib/db";

export type InventoryRow = {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  brandName: string;
  categoryName: string;
  sku: string;
  size: string;
  color: string;
  stock: number;
  lowStockThreshold: number;
  priceCents: number;
  updatedAt: Date;
};

export type InventoryKpis = {
  totalSkus: number;
  unitsInStock: number;
  lowStockSkus: number;
  outOfStockSkus: number;
};

function getInventoryRowsRaw() {
  return prisma.productVariant.findMany({
    orderBy: [{ updatedAt: "desc" }, { sku: "asc" }],
    select: {
      id: true,
      productId: true,
      sku: true,
      size: true,
      color: true,
      stock: true,
      lowStockThreshold: true,
      priceCents: true,
      updatedAt: true,
      product: {
        select: {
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
            },
          },
        },
      },
    },
  });
}

export async function getInventory(): Promise<InventoryRow[]> {
  const variants = await getInventoryRowsRaw();

  return variants.map((variant) => ({
    id: variant.id,
    productId: variant.productId,
    productName: variant.product.name,
    productSlug: variant.product.slug,
    brandName: variant.product.brand.name,
    categoryName: variant.product.category.name,
    sku: variant.sku,
    size: variant.size,
    color: variant.color,
    stock: variant.stock,
    lowStockThreshold: variant.lowStockThreshold,
    priceCents: variant.priceCents,
    updatedAt: variant.updatedAt,
  }));
}

export async function getInventoryKpis(): Promise<InventoryKpis> {
  const variants = await prisma.productVariant.findMany({
    select: {
      stock: true,
      lowStockThreshold: true,
    },
  });

  return variants.reduce<InventoryKpis>(
    (kpis, variant) => ({
      totalSkus: kpis.totalSkus + 1,
      unitsInStock: kpis.unitsInStock + variant.stock,
      lowStockSkus:
        kpis.lowStockSkus +
        (variant.stock > 0 && variant.stock <= variant.lowStockThreshold
          ? 1
          : 0),
      outOfStockSkus: kpis.outOfStockSkus + (variant.stock === 0 ? 1 : 0),
    }),
    {
      totalSkus: 0,
      unitsInStock: 0,
      lowStockSkus: 0,
      outOfStockSkus: 0,
    }
  );
}
