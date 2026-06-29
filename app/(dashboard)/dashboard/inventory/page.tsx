import type { Metadata } from "next";
import {
  BoxesIcon,
  CircleAlertIcon,
  PackageCheckIcon,
  PackageXIcon,
} from "lucide-react";

import { InventoryManager } from "@/components/dashboard/inventory/inventory-manager";
import { KpiCard } from "@/components/dashboard/overview/kpi-card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import {
  getInventory,
  getInventoryKpis,
} from "@/lib/db/queries/inventory.queries";

export const metadata: Metadata = {
  title: "Inventory",
};

export default async function InventoryPage() {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const [inventory, kpis] = await Promise.all([
    getInventory(),
    getInventoryKpis(),
  ]);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Inventory</h1>
        <p className="text-sm text-muted-foreground">
          Monitor SKU-level stock, thresholds, and replenishment signals across
          the catalog.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={BoxesIcon}
          label="Total SKUs"
          value={kpis.totalSkus.toLocaleString("en-US")}
          helper="Product variants tracked"
        />
        <KpiCard
          icon={PackageCheckIcon}
          label="Units In Stock"
          value={kpis.unitsInStock.toLocaleString("en-US")}
          helper="Total sellable units"
        />
        <KpiCard
          icon={CircleAlertIcon}
          label="Low Stock SKUs"
          value={kpis.lowStockSkus.toLocaleString("en-US")}
          helper="Above zero and at threshold"
        />
        <KpiCard
          icon={PackageXIcon}
          label="Out Of Stock SKUs"
          value={kpis.outOfStockSkus.toLocaleString("en-US")}
          helper="Variants with no units"
        />
      </section>

      <InventoryManager inventory={inventory} />
    </main>
  );
}
