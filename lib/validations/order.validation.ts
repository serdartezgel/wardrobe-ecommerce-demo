import { z } from "zod";

import { ORDER_STATUSES } from "@/lib/utils/order-status";

const orderStatusSchema = z.enum(ORDER_STATUSES);

export const orderIdSchema = z.object({
  id: z.string().cuid(),
});

export const updateOrderStatusSchema = orderIdSchema.extend({
  status: orderStatusSchema,
});

export type OrderIdInput = z.infer<typeof orderIdSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
