export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURN_REQUESTED",
  "RETURN_APPROVED",
  "RETURN_REJECTED",
  "REFUNDED",
] as const;

export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatusValue, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return requested",
  RETURN_APPROVED: "Return approved",
  RETURN_REJECTED: "Return rejected",
  REFUNDED: "Refunded",
};

export const ORDER_STATUS_CLASSES: Record<OrderStatusValue, string> = {
  PENDING: "bg-order-pending-subtle text-order-pending",
  CONFIRMED: "bg-order-confirmed-subtle text-order-confirmed",
  PROCESSING: "bg-order-processing-subtle text-order-processing",
  SHIPPED: "bg-order-shipped-subtle text-order-shipped",
  DELIVERED: "bg-order-delivered-subtle text-order-delivered",
  CANCELLED: "bg-order-cancelled-subtle text-order-cancelled",
  RETURN_REQUESTED:
    "bg-order-return-requested-subtle text-order-return-requested",
  RETURN_APPROVED: "bg-order-return-approved-subtle text-order-return-approved",
  RETURN_REJECTED: "bg-order-return-rejected-subtle text-order-return-rejected",
  REFUNDED: "bg-order-refunded-subtle text-order-refunded",
};
