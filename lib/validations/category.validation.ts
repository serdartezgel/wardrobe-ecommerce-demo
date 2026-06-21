import { z } from "zod";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const categoryImageFileSchema = z
  .custom<File>(
    (value) =>
      typeof File !== "undefined" && value instanceof File && value.size > 0,
    "Category image must be an image file."
  )
  .refine(
    (file) => file.size <= MAX_IMAGE_SIZE,
    "Category image must be 2MB or smaller."
  )
  .refine(
    (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
    "Category image must be a JPG, PNG, or WebP image."
  );

export const categoryFormSchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().trim().min(1, "Category name is required.").max(80),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required.")
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens."),
  parentId: z.string().cuid().optional().nullable(),
  imageFile: categoryImageFileSchema.optional(),
});

export const createCategorySchema = categoryFormSchema.omit({ id: true });

export const updateCategorySchema = categoryFormSchema.extend({
  id: z.string().cuid(),
});

export const deleteCategorySchema = z.object({
  id: z.string().cuid(),
});

export const reorderCategoriesSchema = z.object({
  parentId: z.string().cuid().optional().nullable(),
  categoryIds: z.array(z.string().cuid()).min(1),
});

export type CategoryFormInput = z.infer<typeof categoryFormSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type DeleteCategoryInput = z.infer<typeof deleteCategorySchema>;
export type ReorderCategoriesInput = z.infer<typeof reorderCategoriesSchema>;
