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

export const customerProfileSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(120),
  avatarFile: avatarFileSchema.optional(),
});

export type CustomerProfileInput = z.infer<typeof customerProfileSchema>;

export const addressIdSchema = z.object({
  id: z.string().cuid(),
});

export type AddressIdInput = z.infer<typeof addressIdSchema>;

export const addressSchema = z.object({
  label: z.string().trim().max(80).optional(),
  line1: z.string().trim().min(1, "Address line 1 is required.").max(160),
  line2: z.string().trim().max(160).optional(),
  city: z.string().trim().min(1, "City is required.").max(100),
  state: z.string().trim().min(1, "State is required.").max(100),
  postalCode: z.string().trim().min(1, "Postal code is required.").max(30),
  country: z.string().trim().min(1, "Country is required.").max(100),
});

export type AddressInput = z.infer<typeof addressSchema>;

export const createAddressSchema = addressSchema;

export type CreateAddressInput = z.infer<typeof createAddressSchema>;

export const updateAddressSchema = addressSchema.partial().extend({
  id: z.string().cuid(),
});

export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;

export const orderIdSchema = z.object({
  id: z.string().cuid(),
});

export type AccountOrderIdInput = z.infer<typeof orderIdSchema>;

export const wishlistProductSchema = z.object({
  productId: z.string().cuid(),
});

export type WishlistProductInput = z.infer<typeof wishlistProductSchema>;
