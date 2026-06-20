import { z } from "zod";

const MAX_LOGO_SIZE = 2 * 1024 * 1024;
const ACCEPTED_LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"];

const logoFileSchema = z
  .custom<File>(
    (value) =>
      typeof File !== "undefined" && value instanceof File && value.size > 0,
    "Logo must be an image file."
  )
  .refine((file) => file.size <= MAX_LOGO_SIZE, "Logo must be 2MB or smaller.")
  .refine(
    (file) => ACCEPTED_LOGO_TYPES.includes(file.type),
    "Logo must be a JPG, PNG, or WebP image."
  );

export const generalSettingsSchema = z.object({
  name: z.string().trim().min(1, "Store name is required.").max(80),
  contactEmail: z.email("Enter a valid contact email."),
  logoFile: logoFileSchema.optional(),
});

export const shippingTierSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1, "Tier name is required.").max(60),
  feeCents: z
    .number()
    .int()
    .min(0, "Shipping fee cannot be negative.")
    .max(100_000, "Shipping fee is too high."),
  freeOverCents: z
    .number()
    .int()
    .min(0, "Free-over threshold cannot be negative.")
    .max(1_000_000, "Free-over threshold is too high.")
    .optional()
    .nullable(),
});

export const taxShippingSettingsSchema = z.object({
  taxRatePercent: z
    .number()
    .min(0, "Tax rate cannot be negative.")
    .max(25, "Tax rate cannot exceed 25%."),
  shippingTiers: z
    .array(shippingTierSchema)
    .min(1, "At least one shipping tier is required.")
    .max(8, "Use 8 or fewer shipping tiers."),
});

export type GeneralSettingsInput = z.infer<typeof generalSettingsSchema>;
export type ShippingTierInput = z.infer<typeof shippingTierSchema>;
export type TaxShippingSettingsInput = z.infer<
  typeof taxShippingSettingsSchema
>;
