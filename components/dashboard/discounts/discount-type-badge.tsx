import type {
  DiscountTypeValue,
  PromotionTypeValue,
} from "@/lib/db/queries/discount.queries";
import { Badge } from "@/components/ui/badge";
import { formatTypeLabel } from "@/components/dashboard/discounts/discount-format";

interface DiscountTypeBadgeProps {
  type: DiscountTypeValue | PromotionTypeValue;
}

export function DiscountTypeBadge({ type }: DiscountTypeBadgeProps) {
  const isPromotionType =
    type === "PRODUCT_DISCOUNT" ||
    type === "FREE_SHIPPING" ||
    type === "CART_DISCOUNT";

  return (
    <Badge
      className={
        isPromotionType
          ? "bg-discount-promotion-subtle text-discount-promotion"
          : "bg-discount-coupon-subtle text-discount-coupon"
      }
    >
      {formatTypeLabel(type)}
    </Badge>
  );
}
