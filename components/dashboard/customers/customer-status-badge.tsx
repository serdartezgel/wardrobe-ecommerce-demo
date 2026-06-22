import { Badge } from "@/components/ui/badge";

interface CustomerStatusBadgeProps {
  isSuspended: boolean;
}

export function CustomerStatusBadge({
  isSuspended,
}: CustomerStatusBadgeProps) {
  return (
    <Badge
      className={
        isSuspended
          ? "bg-product-inactive-subtle text-product-inactive"
          : "bg-role-customer-subtle text-role-customer"
      }
    >
      {isSuspended ? "Suspended" : "Active"}
    </Badge>
  );
}
