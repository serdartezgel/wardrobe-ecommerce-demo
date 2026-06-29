import type { Metadata } from "next";
import {
  BoxesIcon,
  PackageCheckIcon,
  ReceiptTextIcon,
  UsersIcon,
} from "lucide-react";

import { KpiCard } from "@/components/dashboard/overview/kpi-card";
import { LowStockWidget } from "@/components/dashboard/overview/low-stock-widget";
import { RecentOrdersWidget } from "@/components/dashboard/overview/recent-orders-widget";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import {
  getDashboardKpis,
  getLowStockVariants,
  getRecentOrders,
} from "@/lib/db/queries/overview.queries";
import { formatCents } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Overview",
};

export default async function DashboardPage() {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const [kpis, recentOrders, lowStockVariants] = await Promise.all([
    getDashboardKpis(),
    getRecentOrders(),
    getLowStockVariants(),
  ]);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Overview</h1>
        <p className="text-sm text-muted-foreground">
          Monitor this month&apos;s storefront performance and operational
          alerts.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={ReceiptTextIcon}
          label="Total Revenue"
          value={formatCents(kpis.revenueCents)}
          helper="Confirmed sales this month"
        />
        <KpiCard
          icon={PackageCheckIcon}
          label="Total Orders"
          value={kpis.totalOrders.toLocaleString("en-US")}
          helper="Orders created this month"
        />
        <KpiCard
          icon={BoxesIcon}
          label="Active Products"
          value={kpis.activeProducts.toLocaleString("en-US")}
          helper="Available for storefront merchandising"
        />
        <KpiCard
          icon={UsersIcon}
          label="Registered Customers"
          value={kpis.registeredCustomers.toLocaleString("en-US")}
          helper="Customer accounts in the store"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <RecentOrdersWidget orders={recentOrders} />
        <LowStockWidget variants={lowStockVariants} />
      </section>
    </main>
  );
}
