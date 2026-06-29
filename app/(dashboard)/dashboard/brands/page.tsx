import type { Metadata } from "next";
import {
  BadgeCheckIcon,
  CircleOffIcon,
  PackageIcon,
  TagsIcon,
} from "lucide-react";

import { BrandsManager } from "@/components/dashboard/brands/brands-manager";
import { KpiCard } from "@/components/dashboard/overview/kpi-card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getBrandKpis, getBrands } from "@/lib/db/queries/brand.queries";

export const metadata: Metadata = {
  title: "Brands",
};

export default async function BrandsPage() {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const [brands, kpis] = await Promise.all([getBrands(), getBrandKpis()]);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Brands</h1>
        <p className="text-sm text-muted-foreground">
          Manage brand identities, logo assets, and catalog assignments.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={TagsIcon}
          label="Total Brands"
          value={kpis.totalBrands.toLocaleString("en-US")}
          helper="Catalog brand records"
        />
        <KpiCard
          icon={BadgeCheckIcon}
          label="Brands With Products"
          value={kpis.brandsWithProducts.toLocaleString("en-US")}
          helper="Assigned to at least one product"
        />
        <KpiCard
          icon={PackageIcon}
          label="Assigned Products"
          value={kpis.assignedProducts.toLocaleString("en-US")}
          helper="Products linked to brands"
        />
        <KpiCard
          icon={CircleOffIcon}
          label="Unused Brands"
          value={kpis.unusedBrands.toLocaleString("en-US")}
          helper="No products assigned yet"
        />
      </section>

      <BrandsManager
        brands={brands}
        role={session.user.role === "admin" ? "admin" : "staff"}
      />
    </main>
  );
}
