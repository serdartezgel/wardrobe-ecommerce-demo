export type TimeframeValue =
  | "last_24_hours"
  | "last_7_days"
  | "last_30_days"
  | "this_week"
  | "this_month"
  | "this_year"
  | "all_time";

export interface TimeframeProps {
  label: string;
  value: TimeframeValue;
}

export const TIMEFRAMES: TimeframeProps[] = [
  { label: "Last 24 Hours", value: "last_24_hours" },
  { label: "Last 7 Days", value: "last_7_days" },
  { label: "Last 30 Days", value: "last_30_days" },
  { label: "This Week", value: "this_week" },
  { label: "This Month", value: "this_month" },
  { label: "This Year", value: "this_year" },
  { label: "All Time", value: "all_time" },
];

export const ANALYTICS_TABS = [
  { value: "overview", label: "Overview" },
  { value: "products", label: "Products" },
  { value: "categories", label: "Categories" },
  { value: "customers", label: "Customers" },
  { value: "inventory", label: "Inventory" },
  { value: "financial", label: "Financial" },
  { value: "custom", label: "Custom" },
] as const;

export type AnalyticsTabValue = (typeof ANALYTICS_TABS)[number]["value"];

export type TimeframeRange = {
  start: Date | null;
  end: Date;
};

export function parseTimeframe(value: string | string[] | undefined): TimeframeValue {
  const timeframe = Array.isArray(value) ? value[0] : value;
  const match = TIMEFRAMES.find((item) => item.value === timeframe);

  return match?.value ?? "last_30_days";
}

export function parseAnalyticsTab(value: string | string[] | undefined): AnalyticsTabValue {
  const tab = Array.isArray(value) ? value[0] : value;
  const match = ANALYTICS_TABS.find((item) => item.value === tab);

  return match?.value ?? "overview";
}

export function getTimeframeLabel(value: TimeframeValue): string {
  return TIMEFRAMES.find((item) => item.value === value)?.label ?? "Last 30 Days";
}

export function getTimeframeRange(value: TimeframeValue, now = new Date()): TimeframeRange {
  const end = now;

  if (value === "all_time") {
    return { start: null, end };
  }

  const start = new Date(now);

  if (value === "last_24_hours") {
    start.setHours(start.getHours() - 24);
  } else if (value === "last_7_days") {
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  } else if (value === "last_30_days") {
    start.setDate(start.getDate() - 29);
    start.setHours(0, 0, 0, 0);
  } else if (value === "this_week") {
    const day = start.getDay();
    const daysSinceMonday = day === 0 ? 6 : day - 1;
    start.setDate(start.getDate() - daysSinceMonday);
    start.setHours(0, 0, 0, 0);
  } else if (value === "this_month") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  } else {
    start.setMonth(0, 1);
    start.setHours(0, 0, 0, 0);
  }

  return { start, end };
}

export function buildAnalyticsHref(
  tab: AnalyticsTabValue,
  timeframe: TimeframeValue
): string {
  return `/dashboard/analytics?tab=${tab}&timeframe=${timeframe}`;
}
