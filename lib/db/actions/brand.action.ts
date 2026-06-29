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
  createBrandSchema,
  deleteBrandSchema,
  updateBrandSchema,
  type CreateBrandInput,
  type DeleteBrandInput,
  type UpdateBrandInput,
} from "@/lib/validations/brand.validation";

const BRANDS_PATH = "/dashboard/brands";

function getLogoExtension(file: File): string {
  const extension = file.type.split("/")[1];

  if (!extension) {
    throw new RequestError(400, "Brand logo file type is invalid.");
  }

  return extension === "jpeg" ? "jpg" : extension;
}

function normalizeBrandSlug(slug: string): string {
  const normalized = slugify(slug);

  if (!normalized) throw new RequestError(400, "Brand slug is invalid.");

  return normalized;
}

function revalidateBrandSurfaces(): void {
  revalidatePath(BRANDS_PATH);
  revalidatePath("/", "layout");
}

export async function createBrand(
  params: CreateBrandInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: createBrandSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const slug = normalizeBrandSlug(validated!.slug);
    const existing = await prisma.brand.findUnique({ where: { slug } });

    if (existing) throw new RequestError(400, "Brand slug already exists.");

    let logoUrl: string | null = null;

    if (validated!.logoFile) {
      const file = validated!.logoFile;
      logoUrl = await uploadToR2(
        `brands/brand-${crypto.randomUUID()}.${getLogoExtension(file)}`,
        Buffer.from(await file.arrayBuffer()),
        file.type
      );
    }

    await prisma.$transaction(async (tx) => {
      const created = await tx.brand.create({
        data: {
          name: validated!.name,
          slug,
          logoUrl,
        },
        select: {
          id: true,
          name: true,
          slug: true,
          logoUrl: true,
        },
      });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "CREATE_BRAND",
        entityType: "Brand",
        entityId: created.id,
        after: created,
      });
    });

    revalidateBrandSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function updateBrand(
  params: UpdateBrandInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: updateBrandSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const brand = await prisma.brand.findUnique({
      where: { id: validated!.id },
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
      },
    });

    if (!brand) throw new RequestError(404, "Brand not found.");

    const slug = normalizeBrandSlug(validated!.slug);
    const slugOwner = await prisma.brand.findUnique({ where: { slug } });

    if (slugOwner && slugOwner.id !== brand.id) {
      throw new RequestError(400, "Brand slug already exists.");
    }

    let logoUrl: string | undefined;

    if (validated!.logoFile) {
      const file = validated!.logoFile;
      logoUrl = await uploadToR2(
        `brands/brand-${crypto.randomUUID()}.${getLogoExtension(file)}`,
        Buffer.from(await file.arrayBuffer()),
        file.type
      );
    }

    await prisma.$transaction(async (tx) => {
      const updated = await tx.brand.update({
        where: { id: brand.id },
        data: {
          name: validated!.name,
          slug,
          ...(logoUrl !== undefined && { logoUrl }),
        },
        select: {
          id: true,
          name: true,
          slug: true,
          logoUrl: true,
        },
      });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "UPDATE_BRAND",
        entityType: "Brand",
        entityId: brand.id,
        before: brand,
        after: updated,
      });
    });

    const oldLogoKey =
      logoUrl !== undefined ? getR2KeyFromPublicUrl(brand.logoUrl) : null;

    if (oldLogoKey) await deleteFromR2(oldLogoKey);

    revalidateBrandSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function deleteBrand(
  params: DeleteBrandInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: deleteBrandSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin");

    const brand = await prisma.brand.findUnique({
      where: { id: validated!.id },
      select: {
        id: true,
        logoUrl: true,
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    if (!brand) throw new RequestError(404, "Brand not found.");
    if (brand._count.products > 0) {
      throw new RequestError(400, "Move assigned products before deleting.");
    }

    await prisma.$transaction(async (tx) => {
      await tx.brand.delete({ where: { id: brand.id } });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "DELETE_BRAND",
        entityType: "Brand",
        entityId: brand.id,
        before: {
          id: brand.id,
          logoUrl: brand.logoUrl,
        },
      });
    });

    const logoKey = getR2KeyFromPublicUrl(brand.logoUrl);
    if (logoKey) await deleteFromR2(logoKey);

    revalidateBrandSurfaces();
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}
