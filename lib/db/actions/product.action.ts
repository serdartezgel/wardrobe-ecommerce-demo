"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/auth";
import { RequestError } from "@/lib/config/http-errors";
import { prisma } from "@/lib/db";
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
  createProductSchema,
  deleteProductSchema,
  toggleProductActiveSchema,
  updateProductSchema,
  type CreateProductInput,
  type DeleteProductInput,
  type ProductVariantFormInput,
  type ToggleProductActiveInput,
  type UpdateProductInput,
} from "@/lib/validations/product.validation";

const PRODUCTS_PATH = "/dashboard/products";

function getImageExtension(file: File): string {
  const extension = file.type.split("/")[1];

  if (!extension) throw new RequestError(400, "Product image type is invalid.");

  return extension === "jpeg" ? "jpg" : extension;
}

function normalizeProductSlug(slug: string): string {
  const normalized = slugify(slug);

  if (!normalized) throw new RequestError(400, "Product slug is invalid.");

  return normalized;
}

function revalidateProductSurfaces(productId?: string): void {
  revalidatePath(PRODUCTS_PATH);
  revalidatePath("/", "layout");

  if (productId) {
    revalidatePath(`/dashboard/products/${productId}`);
  }
}

async function uploadProductImages(files: File[]): Promise<string[]> {
  const uploadedUrls: string[] = [];

  for (const file of files) {
    const url = await uploadToR2(
      `products/product-${crypto.randomUUID()}.${getImageExtension(file)}`,
      Buffer.from(await file.arrayBuffer()),
      file.type
    );

    uploadedUrls.push(url);
  }

  return uploadedUrls;
}

async function cleanupUploadedImages(urls: string[]): Promise<void> {
  await Promise.all(
    urls.map(async (url) => {
      const key = getR2KeyFromPublicUrl(url);
      if (key) await deleteFromR2(key);
    })
  );
}

function assertUniqueVariants(variants: ProductVariantFormInput[]): void {
  const skus = new Set<string>();

  for (const variant of variants) {
    const normalizedSku = variant.sku.trim().toLowerCase();

    if (skus.has(normalizedSku)) {
      throw new RequestError(400, "Variant SKUs must be unique.");
    }

    skus.add(normalizedSku);
  }
}

async function assertSlugAvailable(
  slug: string,
  currentProductId?: string
): Promise<void> {
  const product = await prisma.product.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (product && product.id !== currentProductId) {
    throw new RequestError(400, "Product slug already exists.");
  }
}

async function assertSkusAvailable(
  variants: ProductVariantFormInput[],
  currentProductId?: string
): Promise<void> {
  const skus = variants.map((variant) => variant.sku.trim());
  const existingVariants = await prisma.productVariant.findMany({
    where: {
      sku: { in: skus },
      ...(currentProductId && { productId: { not: currentProductId } }),
    },
    select: {
      sku: true,
    },
  });

  if (existingVariants.length > 0) {
    throw new RequestError(
      400,
      `SKU ${existingVariants[0].sku} already exists.`
    );
  }
}

export async function createProduct(
  params: CreateProductInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: createProductSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const slug = normalizeProductSlug(validated!.slug);
    assertUniqueVariants(validated!.variants);
    await assertSlugAvailable(slug);
    await assertSkusAvailable(validated!.variants);

    const uploadedUrls = await uploadProductImages(validated!.imageFiles);

    try {
      await prisma.$transaction(async (tx) => {
        const created = await tx.product.create({
          data: {
            name: validated!.name,
            slug,
            description: validated!.description,
            details: validated!.details || null,
            categoryId: validated!.categoryId,
            brandId: validated!.brandId,
            isActive: validated!.isActive,
            isPublished: validated!.isPublished,
            isFeatured: validated!.isFeatured,
            variants: {
              create: validated!.variants.map((variant) => ({
                sku: variant.sku.trim(),
                size: variant.size.trim(),
                color: variant.color.trim(),
                stock: variant.stock,
                lowStockThreshold: variant.lowStockThreshold,
                priceCents: variant.priceCents,
              })),
            },
            images: {
              create: uploadedUrls.map((url, index) => ({
                url,
                alt: validated!.name,
                displayOrder: index,
              })),
            },
          },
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
          },
        });

        await createAuditLog({
          prisma: tx,
          actor: session!.user,
          action: "CREATE_PRODUCT",
          entityType: "Product",
          entityId: created.id,
          after: {
            ...created,
            imageCount: uploadedUrls.length,
            variants: validated!.variants.map((variant) => ({
              sku: variant.sku.trim(),
              size: variant.size.trim(),
              color: variant.color.trim(),
              stock: variant.stock,
              lowStockThreshold: variant.lowStockThreshold,
              priceCents: variant.priceCents,
            })),
          },
        });
      });
    } catch (error) {
      await cleanupUploadedImages(uploadedUrls);
      throw error;
    }

    revalidateProductSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function updateProduct(
  params: UpdateProductInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: updateProductSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const product = await prisma.product.findUnique({
      where: { id: validated!.id },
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
          select: {
            id: true,
            url: true,
          },
        },
        variants: {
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

    if (!product) throw new RequestError(404, "Product not found.");

    const slug = normalizeProductSlug(validated!.slug);
    assertUniqueVariants(validated!.variants);
    await assertSlugAvailable(slug, product.id);
    await assertSkusAvailable(validated!.variants, product.id);

    const submittedVariantIds = new Set(
      validated!.variants
        .map((variant) => variant.id)
        .filter((id): id is string => Boolean(id))
    );
    const productVariantIds = new Set(
      product.variants.map((variant) => variant.id)
    );

    if (
      Array.from(submittedVariantIds).some(
        (variantId) => !productVariantIds.has(variantId)
      )
    ) {
      throw new RequestError(400, "Variant does not belong to this product.");
    }

    const variantIdsToDelete = product.variants
      .map((variant) => variant.id)
      .filter((id) => !submittedVariantIds.has(id));

    if (variantIdsToDelete.length > 0) {
      const protectedVariants = await prisma.productVariant.findMany({
        where: {
          id: { in: variantIdsToDelete },
          OR: [{ cartItems: { some: {} } }, { orderItems: { some: {} } }],
        },
        select: { sku: true },
      });

      if (protectedVariants.length > 0) {
        throw new RequestError(
          400,
          `Variant ${protectedVariants[0].sku} is already used in carts or orders.`
        );
      }
    }

    const retainedImageIds = new Set(validated!.existingImageIds);
    const productImageIds = new Set(product.images.map((image) => image.id));

    if (
      Array.from(retainedImageIds).some(
        (imageId) => !productImageIds.has(imageId)
      )
    ) {
      throw new RequestError(400, "Image does not belong to this product.");
    }

    const imagesToDelete = product.images.filter(
      (image) => !retainedImageIds.has(image.id)
    );
    const uploadedUrls = await uploadProductImages(validated!.imageFiles);

    try {
      await prisma.$transaction(async (tx) => {
        const updated = await tx.product.update({
          where: { id: product.id },
          data: {
            name: validated!.name,
            slug,
            description: validated!.description,
            details: validated!.details || null,
            categoryId: validated!.categoryId,
            brandId: validated!.brandId,
            isActive: validated!.isActive,
            isPublished: validated!.isPublished,
            isFeatured: validated!.isFeatured,
          },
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
          },
        });

        for (const variant of validated!.variants) {
          const data = {
            sku: variant.sku.trim(),
            size: variant.size.trim(),
            color: variant.color.trim(),
            stock: variant.stock,
            lowStockThreshold: variant.lowStockThreshold,
            priceCents: variant.priceCents,
          };

          if (variant.id) {
            await tx.productVariant.update({
              where: { id: variant.id },
              data,
            });
          } else {
            await tx.productVariant.create({
              data: {
                ...data,
                productId: product.id,
              },
            });
          }
        }

        if (variantIdsToDelete.length > 0) {
          await tx.productVariant.deleteMany({
            where: { id: { in: variantIdsToDelete } },
          });
        }

        if (imagesToDelete.length > 0) {
          await tx.productImage.deleteMany({
            where: { id: { in: imagesToDelete.map((image) => image.id) } },
          });
        }

        const retainedImagesInOrder = validated!.existingImageIds.map(
          (imageId, index) => ({ imageId, index })
        );

        for (const image of retainedImagesInOrder) {
          await tx.productImage.update({
            where: { id: image.imageId },
            data: {
              displayOrder: image.index,
              alt: validated!.name,
            },
          });
        }

        if (uploadedUrls.length > 0) {
          await tx.productImage.createMany({
            data: uploadedUrls.map((url, index) => ({
              productId: product.id,
              url,
              alt: validated!.name,
              displayOrder: retainedImagesInOrder.length + index,
            })),
          });
        }

        await createAuditLog({
          prisma: tx,
          actor: session!.user,
          action: "UPDATE_PRODUCT",
          entityType: "Product",
          entityId: product.id,
          before: {
            id: product.id,
            name: product.name,
            slug: product.slug,
            description: product.description,
            details: product.details,
            categoryId: product.categoryId,
            brandId: product.brandId,
            isActive: product.isActive,
            isPublished: product.isPublished,
            isFeatured: product.isFeatured,
            imageIds: product.images.map((image) => image.id),
            variants: product.variants,
          },
          after: {
            ...updated,
            retainedImageIds: validated!.existingImageIds,
            addedImageCount: uploadedUrls.length,
            variants: validated!.variants.map((variant) => ({
              id: variant.id ?? null,
              sku: variant.sku.trim(),
              size: variant.size.trim(),
              color: variant.color.trim(),
              stock: variant.stock,
              lowStockThreshold: variant.lowStockThreshold,
              priceCents: variant.priceCents,
            })),
          },
        });
      });
    } catch (error) {
      await cleanupUploadedImages(uploadedUrls);
      throw error;
    }

    await Promise.all(
      imagesToDelete.map(async (image) => {
        const key = getR2KeyFromPublicUrl(image.url);
        if (key) await deleteFromR2(key);
      })
    );

    revalidateProductSurfaces(product.id);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function toggleProductActive(
  params: ToggleProductActiveInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: toggleProductActiveSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const product = await prisma.product.findUnique({
      where: { id: validated!.id },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!product) throw new RequestError(404, "Product not found.");

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id: product.id },
        data: {
          isActive: validated!.isActive,
        },
      });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "TOGGLE_PRODUCT_ACTIVE",
        entityType: "Product",
        entityId: product.id,
        before: { id: product.id, isActive: product.isActive },
        after: { id: product.id, isActive: validated!.isActive },
      });
    });

    revalidateProductSurfaces(product.id);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function deleteProduct(
  params: DeleteProductInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: deleteProductSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin");

    const product = await prisma.product.findUnique({
      where: { id: validated!.id },
      select: {
        id: true,
        name: true,
        slug: true,
        categoryId: true,
        brandId: true,
        isActive: true,
        isPublished: true,
        isFeatured: true,
        images: {
          select: {
            url: true,
          },
        },
        variants: {
          select: {
            _count: {
              select: {
                cartItems: true,
                orderItems: true,
              },
            },
          },
        },
      },
    });

    if (!product) throw new RequestError(404, "Product not found.");

    const protectedVariant = product.variants.find(
      (variant) =>
        variant._count.cartItems > 0 || variant._count.orderItems > 0
    );

    if (protectedVariant) {
      throw new RequestError(
        400,
        "Products used in carts or orders cannot be deleted."
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.product.delete({ where: { id: product.id } });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "DELETE_PRODUCT",
        entityType: "Product",
        entityId: product.id,
        before: {
          id: product.id,
          name: product.name,
          slug: product.slug,
          categoryId: product.categoryId,
          brandId: product.brandId,
          isActive: product.isActive,
          isPublished: product.isPublished,
          isFeatured: product.isFeatured,
          imageCount: product.images.length,
        },
      });
    });

    await Promise.all(
      product.images.map(async (image) => {
        const key = getR2KeyFromPublicUrl(image.url);
        if (key) await deleteFromR2(key);
      })
    );

    revalidateProductSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}
