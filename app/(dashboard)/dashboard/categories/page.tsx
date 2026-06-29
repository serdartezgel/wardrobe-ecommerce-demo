import type { Metadata } from "next";
import {
  BoxesIcon,
  FolderTreeIcon,
  PackageIcon,
  TagsIcon,
} from "lucide-react";

import { KpiCard } from "@/components/dashboard/overview/kpi-card";
import { CategoriesManager } from "@/components/dashboard/categories/categories-manager";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import {
  getCategoryKpis,
  getCategoryParentOptions,
  getDashboardCategoryTree,
} from "@/lib/db/queries/category.queries";

export const metadata: Metadata = {
  title: "Categories",
};

export default async function CategoriesPage() {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const [categories, parentOptions, kpis] = await Promise.all([
    getDashboardCategoryTree(),
    getCategoryParentOptions(),
    getCategoryKpis(),
  ]);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Categories</h1>
        <p className="text-sm text-muted-foreground">
          Manage the storefront category hierarchy, merchandising images, and
          sibling display order.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={FolderTreeIcon}
          label="Total Categories"
          value={kpis.totalCategories.toLocaleString("en-US")}
          helper="Nodes across all three levels"
        />
        <KpiCard
          icon={TagsIcon}
          label="Leaf Categories"
          value={kpis.leafCategories.toLocaleString("en-US")}
          helper="Ready for product assignment"
        />
        <KpiCard
          icon={PackageIcon}
          label="Assigned Products"
          value={kpis.assignedProducts.toLocaleString("en-US")}
          helper="Direct category assignments"
        />
        <KpiCard
          icon={BoxesIcon}
          label="Empty Categories"
          value={kpis.emptyCategories.toLocaleString("en-US")}
          helper="No direct products assigned"
        />
      </section>

      <CategoriesManager
        categories={categories}
        parentOptions={parentOptions}
        role={session.user.role === "admin" ? "admin" : "staff"}
      />
    </main>
  );
}
