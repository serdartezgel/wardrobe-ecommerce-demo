import { Badge } from "@/components/ui/badge";
import type { StaffRole } from "@/lib/db/queries/management.queries";

interface StaffRoleBadgeProps {
  role: StaffRole;
}

export function StaffRoleBadge({ role }: StaffRoleBadgeProps) {
  return (
    <Badge
      className={
        role === "admin"
          ? "bg-role-admin-subtle text-role-admin"
          : "bg-role-staff-subtle text-role-staff"
      }
    >
      {role === "admin" ? "Admin" : "Staff"}
    </Badge>
  );
}
