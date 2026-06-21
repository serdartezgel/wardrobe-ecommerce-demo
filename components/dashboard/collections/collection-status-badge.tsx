import { Badge } from "@/components/ui/badge";

interface CollectionStatusBadgeProps {
  isActive: boolean;
}

export function CollectionStatusBadge({
  isActive,
}: CollectionStatusBadgeProps) {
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
