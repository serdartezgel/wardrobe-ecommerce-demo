"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  DistributionPoint,
  FinancialBreakdownPoint,
  RankedMetricRow,
  TrendPoint,
} from "@/lib/db/queries/analytics.queries";

const trendConfig = {
  revenue: { label: "Revenue", color: "var(--chart-1)" },
  orders: { label: "Orders", color: "var(--chart-2)" },
  units: { label: "Units", color: "var(--chart-3)" },
  customers: { label: "Customers", color: "var(--chart-5)" },
} satisfies ChartConfig;

const rankedConfig = {
  revenue: { label: "Revenue", color: "var(--chart-1)" },
  units: { label: "Units", color: "var(--chart-2)" },
} satisfies ChartConfig;

const financialConfig = {
  subtotal: { label: "Subtotal", color: "var(--chart-1)" },
  tax: { label: "Tax", color: "var(--chart-2)" },
  shipping: { label: "Shipping", color: "var(--chart-3)" },
} satisfies ChartConfig;

interface ChartCardProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

function ChartCard({ title, description, children }: ChartCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function toDollars(cents: number): number {
  return Math.round(cents / 100);
}

export function RevenueTrendChart({ data }: { data: TrendPoint[] }) {
  const chartData = data.map((item) => ({
    ...item,
    revenue: toDollars(item.revenueCents),
  }));

  return (
    <ChartCard
      title="Revenue Trend"
      description="Confirmed revenue, order volume, and unit movement."
    >
      <ChartContainer config={trendConfig} className="h-80 w-full">
        <LineChart data={chartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis tickLine={false} axisLine={false} tickMargin={8} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke="var(--color-revenue)"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="orders"
            stroke="var(--color-orders)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ChartContainer>
    </ChartCard>
  );
}

export function UnitTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <ChartCard
      title="Demand Trend"
      description="Units sold and new customers in the selected timeframe."
    >
      <ChartContainer config={trendConfig} className="h-80 w-full">
        <BarChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis tickLine={false} axisLine={false} tickMargin={8} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="units" fill="var(--color-units)" radius={[4, 4, 0, 0]} />
          <Bar
            dataKey="customers"
            fill="var(--color-customers)"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ChartContainer>
    </ChartCard>
  );
}

export function RankedBarChart({
  data,
  title,
  description,
}: {
  data: RankedMetricRow[];
  title: string;
  description: string;
}) {
  const chartData = data.slice(0, 8).map((item) => ({
    ...item,
    revenue: toDollars(item.revenueCents),
  }));

  return (
    <ChartCard title={title} description={description}>
      <ChartContainer config={rankedConfig} className="h-80 w-full">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 8, right: 12, left: 12, bottom: 8 }}
        >
          <CartesianGrid horizontal={false} />
          <XAxis type="number" tickLine={false} axisLine={false} />
          <YAxis
            dataKey="name"
            type="category"
            tickLine={false}
            axisLine={false}
            width={120}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
        </BarChart>
      </ChartContainer>
    </ChartCard>
  );
}

export function DistributionPieChart({
  data,
  title,
  description,
}: {
  data: DistributionPoint[];
  title: string;
  description: string;
}) {
  const config = data.reduce<ChartConfig>((acc, item) => {
    acc[item.key] = { label: item.label, color: item.fill };
    return acc;
  }, {});

  const chartData = data.map((item) => ({
    ...item,
    fill: `var(--color-${item.key})`,
  }));

  return (
    <ChartCard title={title} description={description}>
      <ChartContainer config={config} className="h-80 w-full">
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent nameKey="label" />} />
          <Pie data={chartData} dataKey="value" nameKey="label" innerRadius={62}>
            {chartData.map((entry) => (
              <Cell key={entry.key} fill={entry.fill} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>
    </ChartCard>
  );
}

export function FinancialStackChart({
  data,
}: {
  data: FinancialBreakdownPoint[];
}) {
  const chartData = data.map((item) => ({
    label: item.label,
    subtotal: toDollars(item.subtotalCents),
    tax: toDollars(item.taxCents),
    shipping: toDollars(item.shippingCents),
  }));

  return (
    <ChartCard
      title="Financial Breakdown"
      description="Subtotal, tax, and shipping charges by period."
    >
      <ChartContainer config={financialConfig} className="h-80 w-full">
        <BarChart data={chartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis tickLine={false} axisLine={false} tickMargin={8} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="subtotal" stackId="a" fill="var(--color-subtotal)" />
          <Bar dataKey="tax" stackId="a" fill="var(--color-tax)" />
          <Bar dataKey="shipping" stackId="a" fill="var(--color-shipping)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ChartContainer>
    </ChartCard>
  );
}
