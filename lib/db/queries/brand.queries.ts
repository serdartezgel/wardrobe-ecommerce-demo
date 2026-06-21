import { prisma } from "@/lib/db";

export type BrandRow = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  productCount: number;
  createdAt: Date;
};

export type BrandKpis = {
  totalBrands: number;
  brandsWithProducts: number;
  assignedProducts: number;
  unusedBrands: number;
};

export async function getBrands(): Promise<BrandRow[]> {
  const brands = await prisma.brand.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      createdAt: true,
      _count: {
        select: {
          products: true,
        },
      },
    },
  });

  return brands.map((brand) => ({
    id: brand.id,
    name: brand.name,
    slug: brand.slug,
    logoUrl: brand.logoUrl,
    productCount: brand._count.products,
    createdAt: brand.createdAt,
  }));
}

export async function getBrandKpis(): Promise<BrandKpis> {
  const brands = await prisma.brand.findMany({
    select: {
      _count: {
        select: {
          products: true,
        },
      },
    },
  });

  return brands.reduce<BrandKpis>(
    (kpis, brand) => ({
      totalBrands: kpis.totalBrands + 1,
      brandsWithProducts:
        kpis.brandsWithProducts + (brand._count.products > 0 ? 1 : 0),
      assignedProducts: kpis.assignedProducts + brand._count.products,
      unusedBrands: kpis.unusedBrands + (brand._count.products === 0 ? 1 : 0),
    }),
    {
      totalBrands: 0,
      brandsWithProducts: 0,
      assignedProducts: 0,
      unusedBrands: 0,
    }
  );
}
