"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/auth";
import logger from "@/lib/config/logger";
import { RequestError } from "@/lib/config/http-errors";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import {
  deleteFromR2,
  getR2KeyFromPublicUrl,
  uploadToR2,
} from "@/lib/storage/r2";
import { createAuditLog } from "@/lib/utils/audit";
import {
  generalSettingsSchema,
  taxShippingSettingsSchema,
  type GeneralSettingsInput,
  type TaxShippingSettingsInput,
} from "@/lib/validations/settings.validation";

const SETTINGS_PATH = "/dashboard/settings";

function getLogoExtension(file: File): string {
  const extension = file.type.split("/")[1];

  if (!extension) {
    throw new RequestError(400, "Logo file type is invalid.");
  }

  return extension === "jpeg" ? "jpg" : extension;
}

export async function updateGeneralSettings(
  params: GeneralSettingsInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: generalSettingsSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin");

    const settings = await prisma.storeSettings.findFirst({
      orderBy: { createdAt: "asc" },
    });

    if (!settings) throw new RequestError(404, "Store settings not found.");

    let logoUrl = settings.logoUrl;
    const previousLogoKey = getR2KeyFromPublicUrl(settings.logoUrl);
    let uploadedLogoKey: string | null = null;

    if (validated!.logoFile) {
      const file = validated!.logoFile;
      const key = `settings/logo-${crypto.randomUUID()}.${getLogoExtension(
        file
      )}`;
      uploadedLogoKey = key;
      logoUrl = await uploadToR2(
        key,
        Buffer.from(await file.arrayBuffer()),
        file.type
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.storeSettings.update({
        where: { id: settings.id },
        data: {
          name: validated!.name,
          contactEmail: validated!.contactEmail,
          logoUrl,
        },
      });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "UPDATE_GENERAL_SETTINGS",
        entityType: "StoreSettings",
        entityId: settings.id,
        before: {
            name: settings.name,
            contactEmail: settings.contactEmail,
            logoUrl: settings.logoUrl,
        },
        after: {
          name: validated!.name,
          contactEmail: validated!.contactEmail,
          logoUrl,
        },
      });
    });

    if (
      uploadedLogoKey &&
      previousLogoKey &&
      previousLogoKey !== uploadedLogoKey
    ) {
      try {
        await deleteFromR2(previousLogoKey);
      } catch (error) {
        logger.error(
          { err: error, key: previousLogoKey },
          "Failed to delete previous store logo from R2."
        );
      }
    }

    revalidatePath(SETTINGS_PATH);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function updateTaxShippingSettings(
  params: TaxShippingSettingsInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: taxShippingSettingsSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin");

    const settings = await prisma.storeSettings.findFirst({
      orderBy: { createdAt: "asc" },
    });

    if (!settings) throw new RequestError(404, "Store settings not found.");

    const taxRateBps = Math.round(validated!.taxRatePercent * 100);
    const shippingTiersJson = JSON.stringify(validated!.shippingTiers);

    await prisma.$transaction(async (tx) => {
      await tx.storeSettings.update({
        where: { id: settings.id },
        data: {
          taxRateBps,
          shippingTiersJson,
        },
      });
      await createAuditLog({
        prisma: tx,
        actor: session!.user,
        action: "UPDATE_TAX_SHIPPING_SETTINGS",
        entityType: "StoreSettings",
        entityId: settings.id,
        before: {
            taxRateBps: settings.taxRateBps,
            shippingTiersJson: settings.shippingTiersJson,
        },
        after: {
          taxRateBps,
          shippingTiersJson,
        },
      });
    });

    revalidatePath(SETTINGS_PATH);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}
