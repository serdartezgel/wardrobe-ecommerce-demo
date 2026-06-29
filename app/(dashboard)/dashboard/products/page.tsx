import type { Metadata } from "next";
import {
  ArchiveIcon,
  BoxesIcon,
  CircleAlertIcon,
  PackageCheckIcon,
} from "lucide-react";

import { ProductsManager } from "@/components/dashboard/products/products-manager";
import { KpiCard } from "@/components/dashboard/overview/kpi-card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getProductKpis, getProducts } from "@/lib/db/queries/product.queries";

export const metadata: Metadata = {
  title: "Products",
};

export default async function ProductsPage() {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const [products, kpis] = await Promise.all([
    getProducts(),
    getProductKpis(),
  ]);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Products</h1>
        <p className="text-sm text-muted-foreground">
          Manage catalog products, publication state, variant pricing, and
          product imagery.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={BoxesIcon}
          label="Total Products"
          value={kpis.totalProducts.toLocaleString("en-US")}
          helper="Catalog product records"
        />
        <KpiCard
          icon={PackageCheckIcon}
          label="Published Products"
          value={kpis.publishedProducts.toLocaleString("en-US")}
          helper="Live or ready for storefront"
        />
        <KpiCard
          icon={ArchiveIcon}
          label="Draft Products"
          value={kpis.draftProducts.toLocaleString("en-US")}
          helper="Saved but not published"
        />
        <KpiCard
          icon={CircleAlertIcon}
          label="Stock Alerts"
          value={kpis.stockAlerts.toLocaleString("en-US")}
          helper="Variants at or below threshold"
        />
      </section>

      <ProductsManager
        products={products}
        role={session.user.role === "admin" ? "admin" : "staff"}
      />
    </main>
  );
}
