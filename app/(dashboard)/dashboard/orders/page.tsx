import type { Metadata } from "next";
import {
  BadgeDollarSignIcon,
  ClipboardListIcon,
  PackageCheckIcon,
  RotateCcwIcon,
} from "lucide-react";

import { OrdersManager } from "@/components/dashboard/orders/orders-manager";
import { KpiCard } from "@/components/dashboard/overview/kpi-card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getOrderKpis, getOrders } from "@/lib/db/queries/order.queries";
import { formatCents } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Orders",
};

export default async function OrdersPage() {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const [orders, kpis] = await Promise.all([getOrders(), getOrderKpis()]);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Orders</h1>
        <p className="text-sm text-muted-foreground">
          Track fulfillment, customer returns, and order value.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={ClipboardListIcon}
          label="Total Orders"
          value={kpis.totalOrders.toLocaleString("en-US")}
          helper="Orders in the system"
        />
        <KpiCard
          icon={PackageCheckIcon}
          label="Open Orders"
          value={kpis.openOrders.toLocaleString("en-US")}
          helper="Pending through shipped"
        />
        <KpiCard
          icon={RotateCcwIcon}
          label="Return Requests"
          value={kpis.returnRequests.toLocaleString("en-US")}
          helper="Awaiting return decision"
        />
        <KpiCard
          icon={BadgeDollarSignIcon}
          label="Confirmed Revenue"
          value={formatCents(kpis.confirmedRevenueCents)}
          helper="Confirmed through delivered"
        />
      </section>

      <OrdersManager orders={orders} />
    </main>
  );
}
