import { z } from "zod";

export const managementRoleSchema = z.enum(["admin", "staff"]);

export type ManagementRoleInput = z.infer<typeof managementRoleSchema>;

export const inviteStaffSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(120),
  email: z.email("Enter a valid email address.").toLowerCase(),
  role: managementRoleSchema,
});

export type InviteStaffInput = z.infer<typeof inviteStaffSchema>;

export const staffIdSchema = z.object({
  id: z.string().cuid(),
});

export type StaffIdInput = z.infer<typeof staffIdSchema>;

export const updateStaffRoleSchema = staffIdSchema.extend({
  role: managementRoleSchema,
});

export type UpdateStaffRoleInput = z.infer<typeof updateStaffRoleSchema>;

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(1, "Reset token is required."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z
      .string()
      .min(8, "Confirm password must be at least 8 characters."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords must match.",
  });

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
