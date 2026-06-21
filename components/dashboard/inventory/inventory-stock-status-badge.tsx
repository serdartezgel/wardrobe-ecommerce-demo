import type { InventoryStockStatus } from "@/lib/utils/inventory";
import { Badge } from "@/components/ui/badge";

interface InventoryStockStatusBadgeProps {
  status: InventoryStockStatus;
}

const stockStatusLabels: Record<InventoryStockStatus, string> = {
  in: "In stock",
  low: "Low stock",
  out: "Out of stock",
};

const stockStatusClasses: Record<InventoryStockStatus, string> = {
  in: "bg-stock-in-subtle text-stock-in",
  low: "bg-stock-low-subtle text-stock-low",
  out: "bg-stock-out-subtle text-stock-out",
};

export function InventoryStockStatusBadge({
  status,
}: InventoryStockStatusBadgeProps) {
  return (
    <Badge variant="secondary" className={stockStatusClasses[status]}>
      {stockStatusLabels[status]}
    </Badge>
  );
}
