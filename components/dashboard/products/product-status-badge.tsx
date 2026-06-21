import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ProductStatusBadgeProps {
  status: "active" | "inactive" | "published" | "draft" | "featured";
}

const statusLabels: Record<ProductStatusBadgeProps["status"], string> = {
  active: "Active",
  inactive: "Inactive",
  published: "Published",
  draft: "Draft",
  featured: "Featured",
};

const statusClasses: Record<ProductStatusBadgeProps["status"], string> = {
  active: "bg-product-active-subtle text-product-active",
  inactive: "bg-product-inactive-subtle text-product-inactive",
  published: "bg-product-active-subtle text-product-active",
  draft: "bg-product-draft-subtle text-product-draft",
  featured: "bg-primary/10 text-primary",
};

export function ProductStatusBadge({ status }: ProductStatusBadgeProps) {
  return (
    <Badge className={cn("rounded-full", statusClasses[status])}>
      {statusLabels[status]}
    </Badge>
  );
}
