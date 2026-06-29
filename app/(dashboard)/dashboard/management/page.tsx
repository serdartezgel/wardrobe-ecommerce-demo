import type { Metadata } from "next";
import {
  ShieldCheckIcon,
  UserCheckIcon,
  UserRoundXIcon,
  UsersIcon,
} from "lucide-react";

import { ManagementManager } from "@/components/dashboard/management/management-manager";
import { KpiCard } from "@/components/dashboard/overview/kpi-card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import {
  getManagementKpis,
  getStaffUsers,
} from "@/lib/db/queries/management.queries";

export const metadata: Metadata = {
  title: "Management",
};

export default async function ManagementPage() {
  const session = await requireAuth();
  requireRole(session, "admin");

  const [staff, kpis] = await Promise.all([
    getStaffUsers(),
    getManagementKpis(),
  ]);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Management</h1>
        <p className="text-sm text-muted-foreground">
          Manage internal admin and staff access.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={UsersIcon}
          label="Internal Users"
          value={kpis.totalStaff.toLocaleString("en-US")}
          helper="Admin and staff accounts"
        />
        <KpiCard
          icon={UserCheckIcon}
          label="Active Users"
          value={kpis.activeStaff.toLocaleString("en-US")}
          helper="Can access dashboard"
        />
        <KpiCard
          icon={UserRoundXIcon}
          label="Deactivated"
          value={kpis.deactivatedStaff.toLocaleString("en-US")}
          helper="Dashboard access paused"
        />
        <KpiCard
          icon={ShieldCheckIcon}
          label="Active Admins"
          value={kpis.admins.toLocaleString("en-US")}
          helper="Full management access"
        />
      </section>

      <ManagementManager staff={staff} currentUserId={session.user.id} />
    </main>
  );
}
