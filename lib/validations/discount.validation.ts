import { z } from "zod";

const discountTypes = ["PERCENTAGE", "FIXED_AMOUNT"] as const;
const promotionTypes = [
  "PRODUCT_DISCOUNT",
  "FREE_SHIPPING",
  "CART_DISCOUNT",
] as const;

const optionalNumberSchema = z.number().int().nonnegative().optional();
const optionalMoneySchema = z.number().nonnegative().optional();
const dateStringSchema = z.string().trim().min(1, "Date is required.");

const couponBaseSchema = z.object({
  id: z.string().cuid().optional(),
  code: z.string().trim().min(1, "Code is required.").max(40),
  type: z.enum(discountTypes),
  value: z.number().positive("Discount value must be greater than 0."),
  minPurchase: optionalMoneySchema,
  maxDiscount: optionalMoneySchema,
  usageLimit: optionalNumberSchema,
  validFrom: dateStringSchema,
  validUntil: dateStringSchema,
  isActive: z.boolean(),
  collectionIds: z.array(z.string().cuid()),
});

const isValidDateRange = (values: {
  validFrom: string;
  validUntil: string;
}) => new Date(values.validUntil) > new Date(values.validFrom);

const dateRangeMessage = {
  message: "Valid until must be after valid from.",
  path: ["validUntil"],
};

const promotionBaseSchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().trim().min(1, "Name is required.").max(120),
  code: z.string().trim().max(40).optional(),
  type: z.enum(promotionTypes),
  discountType: z.enum(discountTypes).optional(),
  discountValue: z.number().positive().optional(),
  minPurchase: optionalMoneySchema,
  maxDiscount: optionalMoneySchema,
  usageLimit: optionalNumberSchema,
  validFrom: dateStringSchema,
  validUntil: dateStringSchema,
  isActive: z.boolean(),
  applyToAllProducts: z.boolean(),
  excludeSaleItems: z.boolean(),
  categoryIds: z.array(z.string().cuid()),
  brandIds: z.array(z.string().cuid()),
  productIds: z.array(z.string().cuid()),
  collectionIds: z.array(z.string().cuid()),
});

const hasPromotionDiscount = (values: {
  type: (typeof promotionTypes)[number];
  discountType?: (typeof discountTypes)[number];
  discountValue?: number;
}) =>
  values.type === "FREE_SHIPPING" ||
  (values.discountType !== undefined && values.discountValue !== undefined);

const promotionDiscountMessage = {
  message: "Discount type and value are required.",
  path: ["discountValue"],
};

export const couponFormSchema = couponBaseSchema.refine(
  isValidDateRange,
  dateRangeMessage
);
export const createCouponSchema = couponBaseSchema
  .omit({ id: true })
  .refine(isValidDateRange, dateRangeMessage);
export const updateCouponSchema = couponBaseSchema
  .extend({
    id: z.string().cuid(),
  })
  .refine(isValidDateRange, dateRangeMessage);
export const deleteCouponSchema = z.object({
  id: z.string().cuid(),
});

export const promotionFormSchema = promotionBaseSchema
  .refine(isValidDateRange, dateRangeMessage)
  .refine(hasPromotionDiscount, promotionDiscountMessage);
export const createPromotionSchema = promotionBaseSchema
  .omit({ id: true })
  .refine(isValidDateRange, dateRangeMessage)
  .refine(hasPromotionDiscount, promotionDiscountMessage);
export const updatePromotionSchema = promotionBaseSchema
  .extend({
    id: z.string().cuid(),
  })
  .refine(isValidDateRange, dateRangeMessage)
  .refine(hasPromotionDiscount, promotionDiscountMessage);
export const deletePromotionSchema = z.object({
  id: z.string().cuid(),
});

export type CouponFormInput = z.infer<typeof couponFormSchema>;
export type CreateCouponInput = z.infer<typeof createCouponSchema>;
export type UpdateCouponInput = z.infer<typeof updateCouponSchema>;
export type DeleteCouponInput = z.infer<typeof deleteCouponSchema>;

export type PromotionFormInput = z.infer<typeof promotionFormSchema>;
export type CreatePromotionInput = z.infer<typeof createPromotionSchema>;
export type UpdatePromotionInput = z.infer<typeof updatePromotionSchema>;
export type DeletePromotionInput = z.infer<typeof deletePromotionSchema>;
