import type { InventoryRow } from "@/lib/db/queries/inventory.queries";
import { InventoryTable } from "@/components/dashboard/inventory/inventory-table";

interface InventoryManagerProps {
  inventory: InventoryRow[];
}

export function InventoryManager({ inventory }: InventoryManagerProps) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-muted-foreground">
          Review SKU availability and update stock counts directly from the
          table.
        </p>
      </div>

      <InventoryTable data={inventory} />
    </section>
  );
}
