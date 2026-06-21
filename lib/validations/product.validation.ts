import { z } from "zod";

const MAX_PRODUCT_IMAGE_SIZE = 4 * 1024 * 1024;
const ACCEPTED_PRODUCT_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const productImageFileSchema = z
  .custom<File>(
    (value) =>
      typeof File !== "undefined" && value instanceof File && value.size > 0,
    "Product image must be an image file."
  )
  .refine(
    (file) => file.size <= MAX_PRODUCT_IMAGE_SIZE,
    "Product image must be 4MB or smaller."
  )
  .refine(
    (file) => ACCEPTED_PRODUCT_IMAGE_TYPES.includes(file.type),
    "Product image must be a JPG, PNG, or WebP image."
  );

export const productVariantFormSchema = z.object({
  id: z.string().cuid().optional(),
  sku: z.string().trim().min(1, "SKU is required.").max(80),
  size: z.string().trim().min(1, "Size is required.").max(40),
  color: z.string().trim().min(1, "Color is required.").max(60),
  stock: z.number().int().min(0, "Stock cannot be negative."),
  lowStockThreshold: z
    .number()
    .int()
    .min(0, "Low-stock threshold cannot be negative."),
  priceCents: z.number().int().min(1, "Price must be greater than zero."),
});

export const productFormSchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().trim().min(1, "Product name is required.").max(160),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required.")
    .max(180)
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must use lowercase letters, numbers, and hyphens."
    ),
  description: z
    .string()
    .trim()
    .min(1, "Description is required.")
    .max(5000),
  details: z.string().trim().max(5000).optional(),
  categoryId: z.string().cuid("Select a category."),
  brandId: z.string().cuid("Select a brand."),
  isActive: z.boolean(),
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
  existingImageIds: z.array(z.string().cuid()),
  imageFiles: z.array(productImageFileSchema),
  variants: z
    .array(productVariantFormSchema)
    .min(1, "Add at least one variant."),
});

export const createProductSchema = productFormSchema.omit({
  id: true,
  existingImageIds: true,
});

export const updateProductSchema = productFormSchema.extend({
  id: z.string().cuid(),
});

export const deleteProductSchema = z.object({
  id: z.string().cuid(),
});

export const toggleProductActiveSchema = z.object({
  id: z.string().cuid(),
  isActive: z.boolean(),
});

export type ProductVariantFormInput = z.infer<
  typeof productVariantFormSchema
>;
export type ProductFormInput = z.infer<typeof productFormSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type DeleteProductInput = z.infer<typeof deleteProductSchema>;
export type ToggleProductActiveInput = z.infer<
  typeof toggleProductActiveSchema
>;
