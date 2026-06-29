import type { Metadata } from "next";

import { AnalyticsTabContent } from "@/components/dashboard/analytics/analytics-tab-content";
import { AnalyticsTabs } from "@/components/dashboard/analytics/analytics-tabs";
import { ExportDropdown } from "@/components/dashboard/analytics/export-dropdown";
import { TimeframeSelector } from "@/components/dashboard/analytics/timeframe-selector";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getAnalyticsTabData } from "@/lib/db/queries/analytics.queries";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";
import {
  getTimeframeLabel,
  parseAnalyticsTab,
  parseTimeframe,
} from "@/lib/utils/analytics";

interface AnalyticsPageProps {
  searchParams: Promise<{
    tab?: string | string[];
    timeframe?: string | string[];
  }>;
}

export const metadata: Metadata = {
  title: "Analytics",
};

export default async function AnalyticsPage({
  searchParams,
}: AnalyticsPageProps) {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const params = await searchParams;
  const activeTab = parseAnalyticsTab(params.tab);
  const timeframe = parseTimeframe(params.timeframe);
  const [data, branding] = await Promise.all([
    getAnalyticsTabData(activeTab, timeframe),
    getStoreBranding(),
  ]);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl font-semibold">Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Detailed reporting across revenue, products, categories, customers,
            inventory, financials, and custom metric views.
          </p>
          <p className="text-xs text-muted-foreground">
            Showing {getTimeframeLabel(timeframe).toLowerCase()}.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <TimeframeSelector value={timeframe} activeTab={activeTab} />
          <ExportDropdown
            rows={data.exportRows}
            tab={activeTab}
            timeframe={timeframe}
            storeName={branding.name}
          />
        </div>
      </div>

      <AnalyticsTabs activeTab={activeTab} timeframe={timeframe}>
        <AnalyticsTabContent activeTab={activeTab} data={data} />
      </AnalyticsTabs>
    </main>
  );
}
