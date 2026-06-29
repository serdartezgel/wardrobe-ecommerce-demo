import type { Metadata } from "next";
import {
  BadgeDollarSignIcon,
  UserCheckIcon,
  UserRoundXIcon,
  UsersIcon,
} from "lucide-react";

import { CustomersManager } from "@/components/dashboard/customers/customers-manager";
import { KpiCard } from "@/components/dashboard/overview/kpi-card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import {
  getCustomerKpis,
  getCustomers,
} from "@/lib/db/queries/customer.queries";
import { formatCents } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Customers",
};

export default async function CustomersPage() {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const [customers, kpis] = await Promise.all([
    getCustomers(),
    getCustomerKpis(),
  ]);
  const role = session.user.role === "admin" ? "admin" : "staff";

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Customers</h1>
        <p className="text-sm text-muted-foreground">
          Review customer accounts, order activity, and account status.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={UsersIcon}
          label="Total Customers"
          value={kpis.totalCustomers.toLocaleString("en-US")}
          helper="Registered customer accounts"
        />
        <KpiCard
          icon={UserCheckIcon}
          label="Active Customers"
          value={kpis.activeCustomers.toLocaleString("en-US")}
          helper="Accounts not suspended"
        />
        <KpiCard
          icon={UserRoundXIcon}
          label="Suspended Customers"
          value={kpis.suspendedCustomers.toLocaleString("en-US")}
          helper="Accounts paused by admin"
        />
        <KpiCard
          icon={BadgeDollarSignIcon}
          label="Customer Revenue"
          value={formatCents(kpis.customerRevenueCents)}
          helper="Confirmed through delivered"
        />
      </section>

      <CustomersManager customers={customers} role={role} />
    </main>
  );
}
