import {
  ORDER_STATUS_CLASSES,
  ORDER_STATUS_LABELS,
  type OrderStatusValue,
} from "@/lib/utils/order-status";
import { Badge } from "@/components/ui/badge";

interface OrderStatusBadgeProps {
  status: OrderStatusValue;
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <Badge variant="secondary" className={ORDER_STATUS_CLASSES[status]}>
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  );
}
