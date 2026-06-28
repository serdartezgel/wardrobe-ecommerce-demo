import { Badge } from "@/components/ui/badge";
import {
  ORDER_STATUS_CLASSES,
  ORDER_STATUS_LABELS,
  type OrderStatusValue,
} from "@/lib/utils/order-status";

interface AccountOrderStatusBadgeProps {
  status: OrderStatusValue;
}

export function AccountOrderStatusBadge({
  status,
}: AccountOrderStatusBadgeProps) {
  return (
    <Badge variant="secondary" className={ORDER_STATUS_CLASSES[status]}>
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  );
}
