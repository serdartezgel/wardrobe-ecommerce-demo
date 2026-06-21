import { prisma } from "@/lib/db";

export type CollectionRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  isActive: boolean;
  productCount: number;
  productIds: string[];
  createdAt: Date;
};

export type CollectionKpis = {
  totalCollections: number;
  activeCollections: number;
  assignedProducts: number;
  emptyCollections: number;
};

export type CollectionProductOption = {
  id: string;
  name: string;
  slug: string;
  brandName: string;
  categoryName: string;
  imageUrl: string | null;
};

export async function getCollections(): Promise<CollectionRow[]> {
  const collections = await prisma.collection.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      coverImageUrl: true,
      isActive: true,
      createdAt: true,
      products: {
        orderBy: { displayOrder: "asc" },
        select: {
          productId: true,
        },
      },
      _count: {
        select: {
          products: true,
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
    isActive: collection.isActive,
    productCount: collection._count.products,
    productIds: collection.products.map((product) => product.productId),
    createdAt: collection.createdAt,
  }));
}

export async function getCollectionKpis(): Promise<CollectionKpis> {
  const collections = await prisma.collection.findMany({
    select: {
      isActive: true,
      _count: {
        select: {
          products: true,
        },
      },
    },
  });

  return collections.reduce<CollectionKpis>(
    (kpis, collection) => ({
      totalCollections: kpis.totalCollections + 1,
      activeCollections:
        kpis.activeCollections + (collection.isActive ? 1 : 0),
      assignedProducts: kpis.assignedProducts + collection._count.products,
      emptyCollections:
        kpis.emptyCollections + (collection._count.products === 0 ? 1 : 0),
    }),
    {
      totalCollections: 0,
      activeCollections: 0,
      assignedProducts: 0,
      emptyCollections: 0,
    }
  );
}

export async function getPublishedProductsForSelect(): Promise<
  CollectionProductOption[]
> {
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      isPublished: true,
    },
    orderBy: { name: "asc" },
    select: {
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
        },
      },
      images: {
        orderBy: { displayOrder: "asc" },
        take: 1,
        select: {
          url: true,
        },
      },
    },
  });

  return products.map((product) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    brandName: product.brand.name,
    categoryName: product.category.name,
    imageUrl: product.images[0]?.url ?? null,
  }));
}
