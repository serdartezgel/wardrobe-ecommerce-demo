"use server";

import { revalidatePath } from "next/cache";

import type { PrismaClient } from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth/auth";
import { RequestError } from "@/lib/config/http-errors";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import { uploadToR2 } from "@/lib/storage/r2";
import { createAuditLog } from "@/lib/utils/audit";
import { buildCompoundCategorySlug, slugify } from "@/lib/utils/url";
import {
  createCategorySchema,
  deleteCategorySchema,
  reorderCategoriesSchema,
  updateCategorySchema,
  type CreateCategoryInput,
  type DeleteCategoryInput,
  type ReorderCategoriesInput,
  type UpdateCategoryInput,
} from "@/lib/validations/category.validation";

const CATEGORIES_PATH = "/dashboard/categories";

type CategoryForHierarchy = {
  id: string;
  name: string;
  slug: string;
  level: number;
  parentId: string | null;
};

function getImageExtension(file: File): string {
  const extension = file.type.split("/")[1];

  if (!extension) {
    throw new RequestError(400, "Category image file type is invalid.");
  }

  return extension === "jpeg" ? "jpg" : extension;
}

function normalizeParentId(parentId: string | null | undefined): string | null {
  return parentId ?? null;
}

function buildCategorySlug(parentSlug: string | null, slug: string): string {
  const leafSlug = slugify(slug);

  if (!leafSlug) throw new RequestError(400, "Category slug is invalid.");

  return parentSlug
    ? buildCompoundCategorySlug([parentSlug, leafSlug])
    : leafSlug;
}

function getDescendants(
  category: CategoryForHierarchy,
  categories: CategoryForHierarchy[]
): CategoryForHierarchy[] {
  const children = categories.filter((item) => item.parentId === category.id);

  return children.flatMap((child) => [
    child,
    ...getDescendants(child, categories),
  ]);
}

function getMaxDescendantDepth(
  category: CategoryForHierarchy,
  categories: CategoryForHierarchy[]
): number {
  const children = categories.filter((item) => item.parentId === category.id);
  if (children.length === 0) return 0;

  return Math.max(
    ...children.map((child) => 1 + getMaxDescendantDepth(child, categories))
  );
}

async function getSiblingDisplayOrder(
  prisma: PrismaClient,
  parentId: string | null
): Promise<number> {
  const aggregate = await prisma.category.aggregate({
    where: { parentId },
    _max: { displayOrder: true },
  });

  return (aggregate._max.displayOrder ?? -1) + 1;
}

function revalidateCategorySurfaces(): void {
  revalidatePath(CATEGORIES_PATH);
  revalidatePath("/", "layout");
}

export async function createCategory(
  params: CreateCategoryInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: createCategorySchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const parentId = normalizeParentId(validated!.parentId);
    const parent = parentId
      ? await prisma.category.findUnique({
          where: { id: parentId },
          select: { id: true, slug: true, level: true },
        })
      : null;

    if (parentId && !parent) throw new RequestError(404, "Parent category not found.");
    if (parent && parent.level >= 3) {
      throw new RequestError(400, "Level 3 categories cannot be parents.");
    }

    const slug = buildCategorySlug(parent?.slug ?? null, validated!.slug);
    const existing = await prisma.category.findUnique({ where: { slug } });

    if (existing) throw new RequestError(400, "Category slug already exists.");

    let imageUrl: string | null = null;

    if (validated!.imageFile) {
      const file = validated!.imageFile;
      imageUrl = await uploadToR2(
        `categories/category-${crypto.randomUUID()}.${getImageExtension(file)}`,
        Buffer.from(await file.arrayBuffer()),
        file.type
      );
    }

    const displayOrder = await getSiblingDisplayOrder(prisma, parentId);

    const created = await prisma.category.create({
      data: {
        name: validated!.name,
        slug,
        parentId,
        level: parent ? parent.level + 1 : 1,
        imageUrl,
        displayOrder,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        parentId: true,
        level: true,
        imageUrl: true,
        displayOrder: true,
      },
    });

    await createAuditLog({
      prisma,
      actor: session!.user,
      action: "CREATE_CATEGORY",
      entityType: "Category",
      entityId: created.id,
      after: created,
    });

    revalidateCategorySurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function updateCategory(
  params: UpdateCategoryInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: updateCategorySchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const category = await prisma.category.findUnique({
      where: { id: validated!.id },
      select: {
        id: true,
        name: true,
        slug: true,
        level: true,
        parentId: true,
        imageUrl: true,
        displayOrder: true,
      },
    });

    if (!category) throw new RequestError(404, "Category not found.");

    const allCategories = await prisma.category.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        level: true,
        parentId: true,
      },
    });

    const parentId = normalizeParentId(validated!.parentId);
    if (parentId === category.id) {
      throw new RequestError(400, "A category cannot be its own parent.");
    }

    const descendants = getDescendants(category, allCategories);
    if (parentId && descendants.some((child) => child.id === parentId)) {
      throw new RequestError(400, "A category cannot move under its child.");
    }

    const parent = parentId
      ? await prisma.category.findUnique({
          where: { id: parentId },
          select: { id: true, slug: true, level: true },
        })
      : null;

    if (parentId && !parent) throw new RequestError(404, "Parent category not found.");
    if (parent && parent.level >= 3) {
      throw new RequestError(400, "Level 3 categories cannot be parents.");
    }

    const nextLevel = parent ? parent.level + 1 : 1;
    if (nextLevel + getMaxDescendantDepth(category, allCategories) > 3) {
      throw new RequestError(400, "This move would exceed three category levels.");
    }

    const slug = buildCategorySlug(parent?.slug ?? null, validated!.slug);
    const slugOwner = await prisma.category.findUnique({ where: { slug } });

    if (slugOwner && slugOwner.id !== category.id) {
      throw new RequestError(400, "Category slug already exists.");
    }

    let imageUrl: string | undefined;

    if (validated!.imageFile) {
      const file = validated!.imageFile;
      imageUrl = await uploadToR2(
        `categories/category-${crypto.randomUUID()}.${getImageExtension(file)}`,
        Buffer.from(await file.arrayBuffer()),
        file.type
      );
    }

    const movedToNewParent = parentId !== category.parentId;
    const displayOrder = movedToNewParent
      ? await getSiblingDisplayOrder(prisma, parentId)
      : undefined;

    await prisma.$transaction(async (tx) => {
      await tx.category.update({
        where: { id: category.id },
        data: {
          name: validated!.name,
          slug,
          parentId,
          level: nextLevel,
          ...(imageUrl !== undefined && { imageUrl }),
          ...(displayOrder !== undefined && { displayOrder }),
        },
      });

      for (const descendant of descendants) {
        const levelOffset = descendant.level - category.level;
        const relativeSlug = descendant.slug.startsWith(`${category.slug}-`)
          ? descendant.slug.slice(category.slug.length + 1)
          : slugify(descendant.name);

        await tx.category.update({
          where: { id: descendant.id },
          data: {
            level: nextLevel + levelOffset,
            slug: buildCompoundCategorySlug([slug, relativeSlug]),
          },
        });
      }

      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "UPDATE_CATEGORY",
        entityType: "Category",
        entityId: category.id,
        before: category,
        after: {
          id: category.id,
          name: validated!.name,
          slug,
          parentId,
          level: nextLevel,
          imageUrl: imageUrl ?? category.imageUrl,
          displayOrder: displayOrder ?? category.displayOrder,
          descendantIds: descendants.map((descendant) => descendant.id),
        },
      });
    });

    revalidateCategorySurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function deleteCategory(
  params: DeleteCategoryInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: deleteCategorySchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin");

    const category = await prisma.category.findUnique({
      where: { id: validated!.id },
      select: {
        id: true,
        name: true,
        slug: true,
        parentId: true,
        level: true,
        imageUrl: true,
        displayOrder: true,
        _count: {
          select: {
            children: true,
            products: true,
          },
        },
      },
    });

    if (!category) throw new RequestError(404, "Category not found.");
    if (category._count.children > 0) {
      throw new RequestError(400, "Delete child categories first.");
    }
    if (category._count.products > 0) {
      throw new RequestError(400, "Move assigned products before deleting.");
    }

    await prisma.$transaction(async (tx) => {
      await tx.category.delete({ where: { id: category.id } });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "DELETE_CATEGORY",
        entityType: "Category",
        entityId: category.id,
        before: {
          id: category.id,
          name: category.name,
          slug: category.slug,
          parentId: category.parentId,
          level: category.level,
          imageUrl: category.imageUrl,
          displayOrder: category.displayOrder,
        },
      });
    });

    revalidateCategorySurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function reorderCategories(
  params: ReorderCategoriesInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: reorderCategoriesSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const parentId = normalizeParentId(validated!.parentId);
    const siblings = await prisma.category.findMany({
      where: { parentId },
      select: { id: true, displayOrder: true },
      orderBy: { displayOrder: "asc" },
    });
    const siblingIds = new Set(siblings.map((category) => category.id));

    if (siblings.length !== validated!.categoryIds.length) {
      throw new RequestError(400, "Reorder all sibling categories together.");
    }

    const allIdsAreSiblings = validated!.categoryIds.every((id) =>
      siblingIds.has(id)
    );

    if (!allIdsAreSiblings) {
      throw new RequestError(400, "Categories can only reorder within one parent.");
    }

    await prisma.$transaction(async (tx) => {
      for (const [displayOrder, id] of validated!.categoryIds.entries()) {
        await tx.category.update({
          where: { id },
          data: { displayOrder },
        });
      }

      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "REORDER_CATEGORIES",
        entityType: "Category",
        entityId: parentId ?? "root",
        before: {
          parentId,
          categoryIds: siblings.map((category) => category.id),
        },
        after: {
          parentId,
          categoryIds: validated!.categoryIds,
        },
      });
    });

    revalidateCategorySurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}
