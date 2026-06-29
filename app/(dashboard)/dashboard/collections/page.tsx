import type { Metadata } from "next";
import {
  BadgeCheckIcon,
  CircleOffIcon,
  FolderKanbanIcon,
  PackageIcon,
} from "lucide-react";

import { CollectionsManager } from "@/components/dashboard/collections/collections-manager";
import { KpiCard } from "@/components/dashboard/overview/kpi-card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import {
  getCollectionKpis,
  getCollections,
  getPublishedProductsForSelect,
} from "@/lib/db/queries/collection.queries";

export const metadata: Metadata = {
  title: "Collections",
};

export default async function CollectionsPage() {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const [collections, kpis, products] = await Promise.all([
    getCollections(),
    getCollectionKpis(),
    getPublishedProductsForSelect(),
  ]);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Collections</h1>
        <p className="text-sm text-muted-foreground">
          Build curated product groups for storefront collection pages.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={FolderKanbanIcon}
          label="Total Collections"
          value={kpis.totalCollections.toLocaleString("en-US")}
          helper="Curated catalog groups"
        />
        <KpiCard
          icon={BadgeCheckIcon}
          label="Active Collections"
          value={kpis.activeCollections.toLocaleString("en-US")}
          helper="Available for storefront use"
        />
        <KpiCard
          icon={PackageIcon}
          label="Assigned Products"
          value={kpis.assignedProducts.toLocaleString("en-US")}
          helper="Products linked to collections"
        />
        <KpiCard
          icon={CircleOffIcon}
          label="Empty Collections"
          value={kpis.emptyCollections.toLocaleString("en-US")}
          helper="No products assigned yet"
        />
      </section>

      <CollectionsManager
        collections={collections}
        products={products}
        role={session.user.role === "admin" ? "admin" : "staff"}
      />
    </main>
  );
}
