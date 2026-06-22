import { z } from "zod";

const ACCEPTED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_SIZE = 2 * 1024 * 1024;

const avatarFileSchema = z
  .instanceof(File)
  .refine((file) => file.size <= MAX_AVATAR_SIZE, {
    message: "Avatar must be 2MB or smaller.",
  })
  .refine((file) => ACCEPTED_AVATAR_TYPES.includes(file.type), {
    message: "Avatar must be a JPG, PNG, or WebP image.",
  });

export const dashboardProfileSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(120),
  avatarFile: avatarFileSchema.optional(),
});

export type DashboardProfileInput = z.infer<typeof dashboardProfileSchema>;

export const dashboardPasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Current password is required."),
    newPassword: z.string().min(8, "New password must be at least 8 characters."),
    confirmPassword: z
      .string()
      .min(8, "Confirm password must be at least 8 characters."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords must match.",
  });

export type DashboardPasswordInput = z.infer<typeof dashboardPasswordSchema>;
