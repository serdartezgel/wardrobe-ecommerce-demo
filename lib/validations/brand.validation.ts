import { z } from "zod";

const MAX_LOGO_SIZE = 2 * 1024 * 1024;
const ACCEPTED_LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"];

const brandLogoFileSchema = z
  .custom<File>(
    (value) =>
      typeof File !== "undefined" && value instanceof File && value.size > 0,
    "Brand logo must be an image file."
  )
  .refine(
    (file) => file.size <= MAX_LOGO_SIZE,
    "Brand logo must be 2MB or smaller."
  )
  .refine(
    (file) => ACCEPTED_LOGO_TYPES.includes(file.type),
    "Brand logo must be a JPG, PNG, or WebP image."
  );

export const brandFormSchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().trim().min(1, "Brand name is required.").max(80),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required.")
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens."),
  logoFile: brandLogoFileSchema.optional(),
});

export const createBrandSchema = brandFormSchema.omit({ id: true });

export const updateBrandSchema = brandFormSchema.extend({
  id: z.string().cuid(),
});

export const deleteBrandSchema = z.object({
  id: z.string().cuid(),
});

export type BrandFormInput = z.infer<typeof brandFormSchema>;
export type CreateBrandInput = z.infer<typeof createBrandSchema>;
export type UpdateBrandInput = z.infer<typeof updateBrandSchema>;
export type DeleteBrandInput = z.infer<typeof deleteBrandSchema>;
