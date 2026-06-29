import { requireAuth, requireRole } from "@/lib/auth/auth";
import {
  getAuditLogs,
  getStoreSettings,
} from "@/lib/db/queries/settings.queries";
import { AuditLogTable } from "@/components/dashboard/settings/audit-log-table";
import type { Metadata } from "next";

import { GeneralSettingsForm } from "@/components/dashboard/settings/general-settings-form";
import {
  SettingsTabs,
  settingsTabs,
  type SettingsTabValue,
} from "@/components/dashboard/settings/settings-tabs";
import { TaxShippingForm } from "@/components/dashboard/settings/tax-shipping-form";

interface SettingsPageProps {
  searchParams: Promise<{ tab?: string | string[] }>;
}

export const metadata: Metadata = {
  title: "Settings",
};

function parseActiveTab(tab: string | string[] | undefined): SettingsTabValue {
  const value = Array.isArray(tab) ? tab[0] : tab;
  const match = settingsTabs.find((item) => item.value === value);

  return match?.value ?? "general";
}

async function renderTabContent(activeTab: SettingsTabValue) {
  if (activeTab === "audit-log") {
    const logs = await getAuditLogs();
    return <AuditLogTable data={logs} />;
  }

  const settings = await getStoreSettings();

  if (activeTab === "tax-shipping") {
    return <TaxShippingForm settings={settings} />;
  }

  return <GeneralSettingsForm settings={settings} />;
}

export default async function SettingsPage({
  searchParams,
}: SettingsPageProps) {
  const session = await requireAuth();
  requireRole(session, "admin");

  const { tab } = await searchParams;
  const activeTab = parseActiveTab(tab);
  const content = await renderTabContent(activeTab);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">
          Store Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Configure store identity, checkout rules, and administrative audit
          visibility.
        </p>
      </div>
      <SettingsTabs activeTab={activeTab}>{content}</SettingsTabs>
    </main>
  );
}
