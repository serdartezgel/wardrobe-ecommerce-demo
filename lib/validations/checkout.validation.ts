import { z } from "zod";

export const checkoutAddressSchema = z.object({
  label: z.string().trim().max(60).optional(),
  line1: z.string().trim().min(1, "Address line 1 is required.").max(120),
  line2: z.string().trim().max(120).optional(),
  city: z.string().trim().min(1, "City is required.").max(80),
  state: z.string().trim().min(1, "State is required.").max(80),
  postalCode: z.string().trim().min(1, "Postal code is required.").max(20),
  country: z.string().trim().min(1, "Country is required.").max(80),
});

export const checkoutSavedAddressSchema = z.object({
  mode: z.literal("saved"),
  addressId: z.string().cuid("Select a saved address."),
});

export const checkoutNewAddressSchema = z.object({
  mode: z.literal("new"),
  address: checkoutAddressSchema,
});

export const createCheckoutOrderSchema = z.object({
  address: z.discriminatedUnion("mode", [
    checkoutSavedAddressSchema,
    checkoutNewAddressSchema,
  ]),
  shippingTierId: z.string().trim().min(1, "Select a shipping method."),
});

export const syncCheckoutPaymentSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required."),
});

export const checkoutFormSchema = z.object({
  addressMode: z.enum(["saved", "new"]),
  savedAddressId: z.string(),
  shippingTierId: z.string().trim().min(1, "Select a shipping method."),
  newAddress: checkoutAddressSchema.extend({
    label: z.string().trim().max(60),
    line2: z.string().trim().max(120),
  }),
});

export type CheckoutAddressInput = z.infer<typeof checkoutAddressSchema>;
export type CreateCheckoutOrderInput = z.infer<
  typeof createCheckoutOrderSchema
>;
export type SyncCheckoutPaymentInput = z.infer<
  typeof syncCheckoutPaymentSchema
>;
export type CheckoutFormInput = z.infer<typeof checkoutFormSchema>;
