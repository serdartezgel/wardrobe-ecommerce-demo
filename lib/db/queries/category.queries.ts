import { prisma } from "@/lib/db";

type CategoryRecord = {
  id: string;
  name: string;
  slug: string;
  level: number;
  children: CategoryRecord[];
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
