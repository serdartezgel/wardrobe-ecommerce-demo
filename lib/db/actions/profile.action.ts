"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { auth, requireRole } from "@/lib/auth/auth";
import logger from "@/lib/config/logger";
import { RequestError } from "@/lib/config/http-errors";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import {
  deleteFromR2,
  getR2KeyFromPublicUrl,
  uploadToR2,
} from "@/lib/storage/r2";
import {
  dashboardPasswordSchema,
  dashboardProfileSchema,
  type DashboardPasswordInput,
  type DashboardProfileInput,
} from "@/lib/validations/profile.validation";

const PROFILE_PATH = "/dashboard/profile";
const DASHBOARD_PATH = "/dashboard";

function getAvatarExtension(file: File): string {
  const extension = file.type.split("/")[1];

  if (!extension) {
    throw new RequestError(400, "Avatar file type is invalid.");
  }

  return extension === "jpeg" ? "jpg" : extension;
}

export async function updateDashboardProfile(
  params: DashboardProfileInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: dashboardProfileSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    const user = await prisma.user.findUnique({
      where: { id: session!.user.id },
      select: { id: true, image: true },
    });

    if (!user) throw new RequestError(404, "Profile not found.");

    let image = user.image;
    const previousAvatarKey = getR2KeyFromPublicUrl(user.image);
    let uploadedAvatarKey: string | null = null;

    if (validated!.avatarFile) {
      const file = validated!.avatarFile;
      const key = `avatars/${session!.user.id}-${crypto.randomUUID()}.${getAvatarExtension(
        file
      )}`;
      uploadedAvatarKey = key;
      image = await uploadToR2(
        key,
        Buffer.from(await file.arrayBuffer()),
        file.type
      );
    }

    try {
      await auth.api.updateUser({
        body: {
          name: validated!.name,
          image,
        },
        headers: await headers(),
      });
    } catch (error) {
      if (uploadedAvatarKey) {
        try {
          await deleteFromR2(uploadedAvatarKey);
        } catch (deleteError) {
          logger.error(
            { err: deleteError, key: uploadedAvatarKey },
            "Failed to delete uploaded avatar after profile update failure."
          );
        }
      }

      throw error;
    }

    if (
      uploadedAvatarKey &&
      previousAvatarKey &&
      previousAvatarKey !== uploadedAvatarKey
    ) {
      try {
        await deleteFromR2(previousAvatarKey);
      } catch (error) {
        logger.error(
          { err: error, key: previousAvatarKey },
          "Failed to delete previous dashboard avatar from R2."
        );
      }
    }

    revalidatePath(PROFILE_PATH);
    revalidatePath(DASHBOARD_PATH);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function changeDashboardPassword(
  params: DashboardPasswordInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: dashboardPasswordSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session } = actionResult;

  try {
    requireRole(session!, "admin", "staff");

    await auth.api.changePassword({
      body: {
        currentPassword: validated!.currentPassword,
        newPassword: validated!.newPassword,
        revokeOtherSessions: true,
      },
      headers: await headers(),
    });

    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}
