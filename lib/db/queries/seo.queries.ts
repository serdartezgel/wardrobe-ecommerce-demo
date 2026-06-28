import { prisma } from "@/lib/db";

export type SitemapCategory = {
  slug: string;
  updatedAt: Date;
};

export type SitemapProduct = {
  slug: string;
  categorySlug: string;
  updatedAt: Date;
};

export type SitemapCollection = {
  slug: string;
  updatedAt: Date;
};

export type SitemapEntries = {
  categories: SitemapCategory[];
  products: SitemapProduct[];
  collections: SitemapCollection[];
};

export async function getSitemapEntries(): Promise<SitemapEntries> {
  const [categories, products, collections] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ level: "asc" }, { displayOrder: "asc" }, { name: "asc" }],
      select: {
        slug: true,
        updatedAt: true,
      },
    }),
    prisma.product.findMany({
      where: {
        isActive: true,
        isPublished: true,
      },
      orderBy: { updatedAt: "desc" },
      select: {
        slug: true,
        updatedAt: true,
        category: {
          select: {
            slug: true,
          },
        },
      },
    }),
    prisma.collection.findMany({
      where: {
        isActive: true,
      },
      orderBy: { updatedAt: "desc" },
      select: {
        slug: true,
        updatedAt: true,
      },
    }),
  ]);

  return {
    categories,
    products: products.map((product) => ({
      slug: product.slug,
      categorySlug: product.category.slug,
      updatedAt: product.updatedAt,
    })),
    collections,
  };
}
