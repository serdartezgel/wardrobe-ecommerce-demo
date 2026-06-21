import { prisma } from "@/lib/db";

type CategoryRecord = {
  id: string;
  name: string;
  slug: string;
  level: number;
  children: CategoryRecord[];
};

export type CategoryTreeItem = {
  id: string;
  name: string;
  slug: string;
  level: number;
  imageUrl: string | null;
  displayOrder: number;
  parentId: string | null;
  parentName: string | null;
  productCount: number;
  childrenCount: number;
  children: CategoryTreeItem[];
};

export type CategoryParentOption = {
  id: string;
  name: string;
  slug: string;
  level: number;
  parentId: string | null;
};

export type CategoryKpis = {
  totalCategories: number;
  leafCategories: number;
  assignedProducts: number;
  emptyCategories: number;
};

export async function getCategoryTree(): Promise<CategoryRecord[]> {
  return prisma.category.findMany({
    where: {
      parentId: null,
    },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      level: true,
      children: {
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          slug: true,
          level: true,
          children: {
            orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
            select: {
              id: true,
              name: true,
              slug: true,
              level: true,
              children: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  level: true,
                },
              },
            },
          },
        },
      },
    },
  });
}

export async function getDashboardCategoryTree(): Promise<CategoryTreeItem[]> {
  const categories = await prisma.category.findMany({
    orderBy: [{ level: "asc" }, { displayOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      level: true,
      imageUrl: true,
      displayOrder: true,
      parentId: true,
      parent: {
        select: {
          name: true,
        },
      },
      _count: {
        select: {
          children: true,
          products: true,
        },
      },
    },
  });

  const itemMap = new Map<string, CategoryTreeItem>();

  categories.forEach((category) => {
    itemMap.set(category.id, {
      id: category.id,
      name: category.name,
      slug: category.slug,
      level: category.level,
      imageUrl: category.imageUrl,
      displayOrder: category.displayOrder,
      parentId: category.parentId,
      parentName: category.parent?.name ?? null,
      productCount: category._count.products,
      childrenCount: category._count.children,
      children: [],
    });
  });

  const roots: CategoryTreeItem[] = [];

  itemMap.forEach((item) => {
    if (!item.parentId) {
      roots.push(item);
      return;
    }

    const parent = itemMap.get(item.parentId);
    if (parent) parent.children.push(item);
  });

  const sortItems = (items: CategoryTreeItem[]): CategoryTreeItem[] => {
    items.sort((a, b) => {
      if (a.displayOrder !== b.displayOrder) {
        return a.displayOrder - b.displayOrder;
      }

      return a.name.localeCompare(b.name);
    });

    items.forEach((item) => sortItems(item.children));
    return items;
  };

  return sortItems(roots);
}

export async function getCategoryParentOptions(): Promise<
  CategoryParentOption[]
> {
  return prisma.category.findMany({
    where: {
      level: {
        in: [1, 2],
      },
    },
    orderBy: [{ level: "asc" }, { displayOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      level: true,
      parentId: true,
    },
  });
}

export async function getCategoryKpis(): Promise<CategoryKpis> {
  const categories = await prisma.category.findMany({
    select: {
      _count: {
        select: {
          children: true,
          products: true,
        },
      },
    },
  });

  return categories.reduce<CategoryKpis>(
    (kpis, category) => ({
      totalCategories: kpis.totalCategories + 1,
      leafCategories:
        kpis.leafCategories + (category._count.children === 0 ? 1 : 0),
      assignedProducts: kpis.assignedProducts + category._count.products,
      emptyCategories:
        kpis.emptyCategories + (category._count.products === 0 ? 1 : 0),
    }),
    {
      totalCategories: 0,
      leafCategories: 0,
      assignedProducts: 0,
      emptyCategories: 0,
    }
  );
}
