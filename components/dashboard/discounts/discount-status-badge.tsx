import { Badge } from "@/components/ui/badge";

interface DiscountStatusBadgeProps {
  isActive: boolean;
}

export function DiscountStatusBadge({ isActive }: DiscountStatusBadgeProps) {
  return (
    <Badge
      className={
        isActive
          ? "bg-product-active-subtle text-product-active"
          : "bg-product-inactive-subtle text-product-inactive"
      }
    >
      {isActive ? "Active" : "Inactive"}
    </Badge>
  );
}
