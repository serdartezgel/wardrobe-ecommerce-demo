"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/auth";
import { RequestError } from "@/lib/config/http-errors";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import {
  deleteFromR2,
  getR2KeyFromPublicUrl,
  uploadToR2,
} from "@/lib/storage/r2";
import { createAuditLog } from "@/lib/utils/audit";
import { slugify } from "@/lib/utils/url";
import {
  createCollectionSchema,
  deleteCollectionSchema,
  updateCollectionSchema,
  type CreateCollectionInput,
  type DeleteCollectionInput,
  type UpdateCollectionInput,
} from "@/lib/validations/collection.validation";

const COLLECTIONS_PATH = "/dashboard/collections";

function getCoverExtension(file: File): string {
  const extension = file.type.split("/")[1];

  if (!extension) {
    throw new RequestError(400, "Collection cover file type is invalid.");
  }

  return extension === "jpeg" ? "jpg" : extension;
}

function normalizeCollectionSlug(slug: string): string {
  const normalized = slugify(slug);

  if (!normalized) throw new RequestError(400, "Collection slug is invalid.");

  return normalized;
}

function uniqueProductIds(productIds: string[]): string[] {
  return Array.from(new Set(productIds));
}

function revalidateCollectionSurfaces(): void {
  revalidatePath(COLLECTIONS_PATH);
  revalidatePath("/", "layout");
}

export async function createCollection(
  params: CreateCollectionInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: createCollectionSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const slug = normalizeCollectionSlug(validated!.slug);
    const existing = await prisma.collection.findUnique({ where: { slug } });

    if (existing) {
      throw new RequestError(400, "Collection slug already exists.");
    }

    const productIds = uniqueProductIds(validated!.productIds);
    const assignedProductCount =
      productIds.length > 0
        ? await prisma.product.count({
            where: {
              id: { in: productIds },
              isActive: true,
              isPublished: true,
            },
          })
        : 0;

    if (assignedProductCount !== productIds.length) {
      throw new RequestError(400, "One or more products cannot be assigned.");
    }

    let coverImageUrl: string | null = null;

    if (validated!.coverFile) {
      const file = validated!.coverFile;
      coverImageUrl = await uploadToR2(
        `collections/collection-${crypto.randomUUID()}.${getCoverExtension(
          file
        )}`,
        Buffer.from(await file.arrayBuffer()),
        file.type
      );
    }

    await prisma.$transaction(async (tx) => {
      const created = await tx.collection.create({
        data: {
          name: validated!.name,
          slug,
          description: validated!.description || null,
          coverImageUrl,
          isActive: validated!.isActive,
          products: {
            create: productIds.map((productId, index) => ({
              productId,
              displayOrder: index,
            })),
          },
        },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          coverImageUrl: true,
          isActive: true,
        },
      });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "CREATE_COLLECTION",
        entityType: "Collection",
        entityId: created.id,
        after: { ...created, productIds },
      });
    });

    revalidateCollectionSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function updateCollection(
  params: UpdateCollectionInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: updateCollectionSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const collection = await prisma.collection.findUnique({
      where: { id: validated!.id },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        coverImageUrl: true,
        isActive: true,
        products: {
          select: {
            productId: true,
          },
          orderBy: { displayOrder: "asc" },
        },
      },
    });

    if (!collection) throw new RequestError(404, "Collection not found.");

    const slug = normalizeCollectionSlug(validated!.slug);
    const slugOwner = await prisma.collection.findUnique({ where: { slug } });

    if (slugOwner && slugOwner.id !== collection.id) {
      throw new RequestError(400, "Collection slug already exists.");
    }

    const productIds = uniqueProductIds(validated!.productIds);
    const assignedProductCount =
      productIds.length > 0
        ? await prisma.product.count({
            where: {
              id: { in: productIds },
              isActive: true,
              isPublished: true,
            },
          })
        : 0;

    if (assignedProductCount !== productIds.length) {
      throw new RequestError(400, "One or more products cannot be assigned.");
    }

    let coverImageUrl: string | undefined;

    if (validated!.coverFile) {
      const file = validated!.coverFile;
      coverImageUrl = await uploadToR2(
        `collections/collection-${crypto.randomUUID()}.${getCoverExtension(
          file
        )}`,
        Buffer.from(await file.arrayBuffer()),
        file.type
      );
    }

    await prisma.$transaction(async (tx) => {
      const updatedCollection = await tx.collection.update({
        where: { id: collection.id },
        data: {
          name: validated!.name,
          slug,
          description: validated!.description || null,
          isActive: validated!.isActive,
          ...(coverImageUrl !== undefined && { coverImageUrl }),
        },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          coverImageUrl: true,
          isActive: true,
        },
      });

      await tx.collectionProduct.deleteMany({
        where: { collectionId: collection.id },
      });

      if (productIds.length > 0) {
        await tx.collectionProduct.createMany({
          data: productIds.map((productId, index) => ({
            collectionId: collection.id,
            productId,
            displayOrder: index,
          })),
        });
      }

      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "UPDATE_COLLECTION",
        entityType: "Collection",
        entityId: collection.id,
        before: {
          id: collection.id,
          name: collection.name,
          slug: collection.slug,
          description: collection.description,
          coverImageUrl: collection.coverImageUrl,
          isActive: collection.isActive,
          productIds: collection.products.map((product) => product.productId),
        },
        after: { ...updatedCollection, productIds },
      });

    });

    const oldCoverKey =
      coverImageUrl !== undefined
        ? getR2KeyFromPublicUrl(collection.coverImageUrl)
        : null;

    if (oldCoverKey) await deleteFromR2(oldCoverKey);

    revalidateCollectionSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function deleteCollection(
  params: DeleteCollectionInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: deleteCollectionSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin");

    const collection = await prisma.collection.findUnique({
      where: { id: validated!.id },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        coverImageUrl: true,
        isActive: true,
      },
    });

    if (!collection) throw new RequestError(404, "Collection not found.");

    await prisma.$transaction(async (tx) => {
      await tx.collection.delete({ where: { id: collection.id } });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "DELETE_COLLECTION",
        entityType: "Collection",
        entityId: collection.id,
        before: collection,
      });
    });

    const coverKey = getR2KeyFromPublicUrl(collection.coverImageUrl);
    if (coverKey) await deleteFromR2(coverKey);

    revalidateCollectionSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}
