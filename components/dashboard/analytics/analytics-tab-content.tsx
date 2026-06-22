import {
  BadgeDollarSignIcon,
  ChartNoAxesCombinedIcon,
  PackageIcon,
  ShoppingBagIcon,
} from "lucide-react";

import { AnalyticsMetricCard } from "@/components/dashboard/analytics/analytics-metric-card";
import {
  DistributionPieChart,
  FinancialStackChart,
  RankedBarChart,
  RevenueTrendChart,
  UnitTrendChart,
} from "@/components/dashboard/analytics/analytics-charts";
import {
  CustomerSegmentsTable,
  FinancialBreakdownTable,
  InventoryRiskTable,
  RankedMetricsTable,
} from "@/components/dashboard/analytics/analytics-tables";
import { CustomAnalyticsBuilder } from "@/components/dashboard/analytics/custom-analytics-builder";
import type { AnalyticsTabData } from "@/lib/db/queries/analytics.queries";
import type { AnalyticsTabValue } from "@/lib/utils/analytics";

const metricIcons = [
  BadgeDollarSignIcon,
  ShoppingBagIcon,
  ChartNoAxesCombinedIcon,
  PackageIcon,
];

function MetricGrid({ data }: { data: AnalyticsTabData }) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {data.metrics.map((metric, index) => {
        const Icon = metricIcons[index] ?? ChartNoAxesCombinedIcon;

        return (
          <AnalyticsMetricCard
            key={metric.label}
            icon={Icon}
            label={metric.label}
            value={metric.value}
            helper={metric.helper}
          />
        );
      })}
    </section>
  );
}

export function AnalyticsTabContent({
  activeTab,
  data,
}: {
  activeTab: AnalyticsTabValue;
  data: AnalyticsTabData;
}) {
  if (activeTab === "products") {
    return (
      <>
        <MetricGrid data={data} />
        <div className="grid gap-4 xl:grid-cols-2">
          <RankedBarChart
            data={data.rankedRows}
            title="Top Products"
            description="Products ranked by confirmed revenue."
          />
          <UnitTrendChart data={data.trend} />
        </div>
        <RankedMetricsTable
          title="Product Detail"
          description="Revenue, order count, and units by product."
          rows={data.rankedRows}
        />
      </>
    );
  }

  if (activeTab === "categories") {
    return (
      <>
        <MetricGrid data={data} />
        <div className="grid gap-4 xl:grid-cols-2">
          <RankedBarChart
            data={data.rankedRows}
            title="Category Revenue"
            description="Categories ranked by confirmed revenue."
          />
          <RevenueTrendChart data={data.trend} />
        </div>
        <RankedMetricsTable
          title="Category Detail"
          description="Revenue and demand grouped by category."
          rows={data.rankedRows}
        />
      </>
    );
  }

  if (activeTab === "customers") {
    return (
      <>
        <MetricGrid data={data} />
        <div className="grid gap-4 xl:grid-cols-2">
          <UnitTrendChart data={data.trend} />
          <CustomerSegmentsTable rows={data.customerSegments} />
        </div>
      </>
    );
  }

  if (activeTab === "inventory") {
    return (
      <>
        <MetricGrid data={data} />
        <div className="grid gap-4 xl:grid-cols-2">
          <DistributionPieChart
            data={data.distributions}
            title="Stock Breakdown"
            description="In-stock, low-stock, and out-of-stock SKU counts."
          />
          <RankedBarChart
            data={data.rankedRows}
            title="Brand Revenue"
            description="Inventory movement reflected through brand sales."
          />
        </div>
        <InventoryRiskTable rows={data.inventoryRows} />
      </>
    );
  }

  if (activeTab === "financial") {
    return (
      <>
        <MetricGrid data={data} />
        <div className="grid gap-4 xl:grid-cols-2">
          <FinancialStackChart data={data.financialRows} />
          <DistributionPieChart
            data={data.distributions}
            title="Order Status Mix"
            description="Operational state of orders in this timeframe."
          />
        </div>
        <FinancialBreakdownTable rows={data.financialRows} />
      </>
    );
  }

  if (activeTab === "custom") {
    return <CustomAnalyticsBuilder data={data} />;
  }

  return (
    <>
      <MetricGrid data={data} />
      <div className="grid gap-4 xl:grid-cols-2">
        <RevenueTrendChart data={data.trend} />
        <DistributionPieChart
          data={data.distributions}
          title="Order Status Mix"
          description="Current order lifecycle distribution."
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <RankedMetricsTable
          title="Top Products"
          description="Highest revenue products in the selected timeframe."
          rows={data.rankedRows}
        />
        <CustomerSegmentsTable rows={data.customerSegments} />
      </div>
    </>
  );
}
