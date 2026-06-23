import { z } from "zod";

export const addToCartSchema = z.object({
  variantId: z.string().cuid(),
  quantity: z.coerce.number().int().min(1).max(99),
});

export const updateCartQuantitySchema = z.object({
  cartItemId: z.string().cuid(),
  quantity: z.coerce.number().int().min(1).max(99),
});

export const removeFromCartSchema = z.object({
  cartItemId: z.string().cuid(),
});

export const mergeGuestCartSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().cuid(),
        quantity: z.coerce.number().int().min(1).max(99),
      })
    )
    .max(100),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartQuantityInput = z.infer<
  typeof updateCartQuantitySchema
>;
export type RemoveFromCartInput = z.infer<typeof removeFromCartSchema>;
export type MergeGuestCartInput = z.infer<typeof mergeGuestCartSchema>;
