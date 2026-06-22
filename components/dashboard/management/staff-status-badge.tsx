import { Badge } from "@/components/ui/badge";

interface StaffStatusBadgeProps {
  isSuspended: boolean;
}

export function StaffStatusBadge({ isSuspended }: StaffStatusBadgeProps) {
  return (
    <Badge
      className={
        isSuspended
          ? "bg-product-inactive-subtle text-product-inactive"
          : "bg-role-staff-subtle text-role-staff"
      }
    >
      {isSuspended ? "Deactivated" : "Active"}
    </Badge>
  );
}
