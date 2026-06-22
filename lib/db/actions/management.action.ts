"use server";

import { revalidatePath } from "next/cache";

import { auth, requireRole } from "@/lib/auth/auth";
import { RequestError } from "@/lib/config/http-errors";
import { prisma as prismaClient } from "@/lib/db";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import {
  inviteStaffSchema,
  staffIdSchema,
  updateStaffRoleSchema,
  type InviteStaffInput,
  type StaffIdInput,
  type UpdateStaffRoleInput,
} from "@/lib/validations/management.validation";

const MANAGEMENT_PATH = "/dashboard/management";

function assertEmailConfigured(): void {
  if (
    !process.env.RESEND_API_KEY ||
    !process.env.RESEND_FROM_EMAIL ||
    !process.env.NEXT_PUBLIC_APP_URL
  ) {
    throw new RequestError(
      400,
      "Email delivery is not configured. Add RESEND_API_KEY, RESEND_FROM_EMAIL, and NEXT_PUBLIC_APP_URL before inviting staff."
    );
  }
}

async function assertActiveAdminInvariant(
  prisma: typeof prismaClient,
  targetId: string,
  nextRole?: "admin" | "staff",
  nextSuspended?: boolean
): Promise<void> {
  const target = await prisma.user.findFirst({
    where: { id: targetId, role: { in: ["admin", "staff"] } },
    select: { id: true, role: true, isSuspended: true },
  });

  if (!target) throw new RequestError(404, "Staff account not found.");

  const targetWillBeActive = nextSuspended ?? target.isSuspended ? false : true;
  const targetWillBeAdmin = (nextRole ?? target.role) === "admin";
  const targetRemainsActiveAdmin = targetWillBeActive && targetWillBeAdmin;

  if (targetRemainsActiveAdmin) return;

  const activeAdminCount = await prisma.user.count({
    where: { role: "admin", isSuspended: false },
  });

  if (
    target.role === "admin" &&
    !target.isSuspended &&
    activeAdminCount <= 1
  ) {
    throw new RequestError(400, "At least one active admin must remain.");
  }
}

export async function inviteStaff(
  params: InviteStaffInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: inviteStaffSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin");
    assertEmailConfigured();

    const existingUser = await prisma.user.findUnique({
      where: { email: validated!.email },
      select: { id: true },
    });

    if (existingUser) {
      throw new RequestError(400, "A user with this email already exists.");
    }

    const user = await prisma.user.create({
      data: {
        name: validated!.name,
        email: validated!.email,
        role: validated!.role,
        emailVerified: true,
      },
      select: { id: true, email: true },
    });

    try {
      await auth.api.requestPasswordReset({
        body: {
          email: user.email,
          redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
        },
      });
    } catch (error) {
      await prisma.user.delete({ where: { id: user.id } });
      throw error;
    }

    revalidatePath(MANAGEMENT_PATH);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function updateStaffRole(
  params: UpdateStaffRoleInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: updateStaffRoleSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin");

    if (validated!.id === session!.user.id && validated!.role !== "admin") {
      throw new RequestError(400, "You cannot demote your own admin account.");
    }

    await assertActiveAdminInvariant(prisma, validated!.id, validated!.role);

    await prisma.user.update({
      where: { id: validated!.id },
      data: { role: validated!.role },
    });

    revalidatePath(MANAGEMENT_PATH);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

async function updateStaffSuspension(
  params: StaffIdInput,
  isSuspended: boolean
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: staffIdSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "admin");

    if (validated!.id === session!.user.id && isSuspended) {
      throw new RequestError(
        400,
        "You cannot deactivate your own admin account."
      );
    }

    await assertActiveAdminInvariant(prisma, validated!.id, undefined, isSuspended);

    await prisma.user.update({
      where: { id: validated!.id },
      data: { isSuspended },
    });

    revalidatePath(MANAGEMENT_PATH);
    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}

export async function deactivateStaff(
  params: StaffIdInput
): Promise<ActionResponse> {
  return updateStaffSuspension(params, true);
}

export async function reactivateStaff(
  params: StaffIdInput
): Promise<ActionResponse> {
  return updateStaffSuspension(params, false);
}
