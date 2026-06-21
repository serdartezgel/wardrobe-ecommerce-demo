import { z } from "zod";

const MAX_COVER_SIZE = 3 * 1024 * 1024;
const ACCEPTED_COVER_TYPES = ["image/jpeg", "image/png", "image/webp"];

const collectionCoverFileSchema = z
  .custom<File>(
    (value) =>
      typeof File !== "undefined" && value instanceof File && value.size > 0,
    "Collection cover must be an image file."
  )
  .refine(
    (file) => file.size <= MAX_COVER_SIZE,
    "Collection cover must be 3MB or smaller."
  )
  .refine(
    (file) => ACCEPTED_COVER_TYPES.includes(file.type),
    "Collection cover must be a JPG, PNG, or WebP image."
  );

export const collectionFormSchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().trim().min(1, "Collection name is required.").max(100),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required.")
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens."),
  description: z.string().trim().max(1000).optional(),
  coverFile: collectionCoverFileSchema.optional(),
  isActive: z.boolean(),
  productIds: z.array(z.string().cuid()),
});

export const createCollectionSchema = collectionFormSchema.omit({ id: true });

export const updateCollectionSchema = collectionFormSchema.extend({
  id: z.string().cuid(),
});

export const deleteCollectionSchema = z.object({
  id: z.string().cuid(),
});

export type CollectionFormInput = z.infer<typeof collectionFormSchema>;
export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;
export type UpdateCollectionInput = z.infer<typeof updateCollectionSchema>;
export type DeleteCollectionInput = z.infer<typeof deleteCollectionSchema>;
