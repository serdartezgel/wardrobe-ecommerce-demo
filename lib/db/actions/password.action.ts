"use server";

import { auth } from "@/lib/auth/auth";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/management.validation";

export async function resetPassword(
  params: ResetPasswordInput
): Promise<ActionResponse> {
  const actionResult = await action({
    params,
    schema: resetPasswordSchema,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse;
  }

  const { params: validated } = actionResult;

  try {
    await auth.api.resetPassword({
      body: {
        token: validated!.token,
        newPassword: validated!.password,
      },
    });

    return { success: true, data: null };
  } catch (error) {
    return handleError(error) as ActionResponse;
  }
}
