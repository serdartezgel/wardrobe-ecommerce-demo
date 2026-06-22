"use client";

import { useMemo, useState } from "react";
import { BarChart3Icon, FilterIcon, SlidersHorizontalIcon } from "lucide-react";

import { AnalyticsMetricCard } from "@/components/dashboard/analytics/analytics-metric-card";
import { RankedBarChart } from "@/components/dashboard/analytics/analytics-charts";
import {
  CustomerSegmentsTable,
  RankedMetricsTable,
} from "@/components/dashboard/analytics/analytics-tables";
import type { AnalyticsTabData } from "@/lib/db/queries/analytics.queries";

type MetricKey = "revenue" | "orders" | "customers" | "stock";
type FilterKey = "products" | "customers" | "financial";

const metricOptions: { label: string; value: MetricKey }[] = [
  { label: "Revenue", value: "revenue" },
  { label: "Orders", value: "orders" },
  { label: "Customers", value: "customers" },
  { label: "Stock", value: "stock" },
];

const filterOptions: { label: string; value: FilterKey }[] = [
  { label: "Products", value: "products" },
  { label: "Customers", value: "customers" },
  { label: "Financial", value: "financial" },
];

const nativeSelectClassName =
  "h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

export function CustomAnalyticsBuilder({ data }: { data: AnalyticsTabData }) {
  const [metric, setMetric] = useState<MetricKey>("revenue");
  const [filter, setFilter] = useState<FilterKey>("products");

  const visibleMetrics = useMemo(() => {
    if (metric === "revenue") return data.metrics.slice(0, 2);
    if (metric === "orders") return data.metrics.slice(1, 3);
    if (metric === "customers") return data.metrics.slice(2, 4);

    return [data.metrics[3], data.metrics[0]].filter(Boolean);
  }, [data.metrics, metric]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-primary/10 p-2 text-primary">
            <SlidersHorizontalIcon className="size-4" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <p className="font-medium">Custom Report</p>
            <p className="text-sm text-muted-foreground">
              Choose a metric focus and report filter for this timeframe.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            value={metric}
            onChange={(event) => setMetric(event.target.value as MetricKey)}
            className={nativeSelectClassName}
            aria-label="Select custom metric"
          >
            {metricOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as FilterKey)}
            className={nativeSelectClassName}
            aria-label="Select custom filter"
          >
            {filterOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {visibleMetrics.map((item) => (
          <AnalyticsMetricCard
            key={item.label}
            icon={metric === "stock" ? FilterIcon : BarChart3Icon}
            label={item.label}
            value={item.value}
            helper={item.helper}
          />
        ))}
      </section>

      {filter === "customers" ? (
        <CustomerSegmentsTable rows={data.customerSegments} />
      ) : filter === "financial" ? (
        <RankedMetricsTable
          title="Product Revenue Reference"
          description="Top product revenue shown beside the selected financial focus."
          rows={data.rankedRows}
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          <RankedBarChart
            data={data.rankedRows}
            title="Custom Result Chart"
            description="Ranked revenue for the selected metric and filter."
          />
          <RankedMetricsTable
            title="Custom Result Table"
            description="Detailed rows behind the custom chart."
            rows={data.rankedRows}
          />
        </div>
      )}
    </div>
  );
}
