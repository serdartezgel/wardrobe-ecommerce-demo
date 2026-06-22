import { OrderStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import {
  getTimeframeRange,
  type AnalyticsTabValue,
  type TimeframeValue,
} from "@/lib/utils/analytics";

export type AnalyticsMetric = {
  label: string;
  value: string;
  helper: string;
};

export type AnalyticsExportRow = Record<string, string | number>;

export type TrendPoint = {
  label: string;
  revenueCents: number;
  orders: number;
  units: number;
  customers: number;
};

export type DistributionPoint = {
  key: string;
  label: string;
  value: number;
  fill: string;
};

export type RankedMetricRow = {
  name: string;
  revenueCents: number;
  orders: number;
  units: number;
  averageOrderCents: number;
};

export type CustomerSegmentRow = {
  name: string;
  customers: number;
  revenueCents: number;
  orders: number;
};

export type InventoryRiskRow = {
  name: string;
  sku: string;
  stock: number;
  threshold: number;
  inventoryValueCents: number;
};

export type FinancialBreakdownPoint = {
  label: string;
  subtotalCents: number;
  taxCents: number;
  shippingCents: number;
  totalCents: number;
};

export type AnalyticsTabData = {
  tab: AnalyticsTabValue;
  metrics: AnalyticsMetric[];
  trend: TrendPoint[];
  distributions: DistributionPoint[];
  rankedRows: RankedMetricRow[];
  customerSegments: CustomerSegmentRow[];
  inventoryRows: InventoryRiskRow[];
  financialRows: FinancialBreakdownPoint[];
  exportRows: AnalyticsExportRow[];
};

type AnalyticsOrder = {
  id: string;
  userId: string;
  status: OrderStatus;
  subtotalCents: number;
  taxCents: number;
  shippingCents: number;
  totalCents: number;
  createdAt: Date;
  user: {
    createdAt: Date;
  };
  items: {
    productName: string;
    priceCents: number;
    quantity: number;
    variant: {
      product: {
        category: { name: string };
        brand: { name: string };
      };
    } | null;
  }[];
};

const revenueStatuses: OrderStatus[] = [
  OrderStatus.CONFIRMED,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

const returnedStatuses: OrderStatus[] = [
  OrderStatus.RETURN_REQUESTED,
  OrderStatus.RETURN_APPROVED,
  OrderStatus.RETURN_REJECTED,
  OrderStatus.REFUNDED,
];

const orderStatusFill: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: "var(--color-order-pending)",
  [OrderStatus.CONFIRMED]: "var(--color-order-confirmed)",
  [OrderStatus.PROCESSING]: "var(--color-order-processing)",
  [OrderStatus.SHIPPED]: "var(--color-order-shipped)",
  [OrderStatus.DELIVERED]: "var(--color-order-delivered)",
  [OrderStatus.CANCELLED]: "var(--color-order-cancelled)",
  [OrderStatus.RETURN_REQUESTED]: "var(--color-order-return-requested)",
  [OrderStatus.RETURN_APPROVED]: "var(--color-order-return-approved)",
  [OrderStatus.RETURN_REJECTED]: "var(--color-order-return-rejected)",
  [OrderStatus.REFUNDED]: "var(--color-order-refunded)",
};

function getWhereForTimeframe(timeframe: TimeframeValue) {
  const { start, end } = getTimeframeRange(timeframe);

  if (!start) return undefined;

  return {
    createdAt: {
      gte: start,
      lt: end,
    },
  };
}

function formatNumber(value: number): string {
  return value.toLocaleString("en-US");
}

function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function toTitle(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((item) => item.charAt(0).toUpperCase() + item.slice(1))
    .join(" ");
}

function getBucketKey(date: Date, timeframe: TimeframeValue): string {
  if (timeframe === "last_24_hours") {
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:00`;
  }

  if (timeframe === "this_year" || timeframe === "all_time") {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  }

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")}`;
}

function createTrend(
  orders: AnalyticsOrder[],
  customers: { createdAt: Date }[],
  timeframe: TimeframeValue
): TrendPoint[] {
  const buckets = new Map<string, TrendPoint>();

  for (const order of orders) {
    const key = getBucketKey(order.createdAt, timeframe);
    const bucket =
      buckets.get(key) ??
      ({
        label: key,
        revenueCents: 0,
        orders: 0,
        units: 0,
        customers: 0,
      } satisfies TrendPoint);

    bucket.orders += 1;
    bucket.units += order.items.reduce((total, item) => total + item.quantity, 0);

    if (revenueStatuses.includes(order.status)) {
      bucket.revenueCents += order.totalCents;
    }

    buckets.set(key, bucket);
  }

  for (const customer of customers) {
    const key = getBucketKey(customer.createdAt, timeframe);
    const bucket =
      buckets.get(key) ??
      ({
        label: key,
        revenueCents: 0,
        orders: 0,
        units: 0,
        customers: 0,
      } satisfies TrendPoint);

    bucket.customers += 1;
    buckets.set(key, bucket);
  }

  return [...buckets.values()].sort((a, b) => a.label.localeCompare(b.label));
}

function rankBy(
  orders: AnalyticsOrder[],
  getName: (item: AnalyticsOrder["items"][number]) => string
): RankedMetricRow[] {
  const rows = new Map<string, RankedMetricRow>();

  for (const order of orders) {
    if (!revenueStatuses.includes(order.status)) continue;

    const orderNames = new Set<string>();

    for (const item of order.items) {
      const name = getName(item);
      const existing =
        rows.get(name) ??
        ({
          name,
          revenueCents: 0,
          orders: 0,
          units: 0,
          averageOrderCents: 0,
        } satisfies RankedMetricRow);

      existing.revenueCents += item.priceCents * item.quantity;
      existing.units += item.quantity;
      orderNames.add(name);
      rows.set(name, existing);
    }

    for (const name of orderNames) {
      const existing = rows.get(name);
      if (existing) existing.orders += 1;
    }
  }

  return [...rows.values()]
    .map((row) => ({
      ...row,
      averageOrderCents: row.orders
        ? Math.round(row.revenueCents / row.orders)
        : 0,
    }))
    .sort((a, b) => b.revenueCents - a.revenueCents)
    .slice(0, 10);
}

function getOrderDistributions(orders: AnalyticsOrder[]): DistributionPoint[] {
  const counts = new Map<OrderStatus, number>();

  for (const status of Object.values(OrderStatus)) {
    counts.set(status, 0);
  }

  for (const order of orders) {
    counts.set(order.status, (counts.get(order.status) ?? 0) + 1);
  }

  return [...counts.entries()]
    .filter(([, value]) => value > 0)
    .map(([status, value]) => ({
      key: status.toLowerCase(),
      label: toTitle(status),
      value,
      fill: orderStatusFill[status],
    }));
}

async function getOrdersForTimeframe(
  timeframe: TimeframeValue
): Promise<AnalyticsOrder[]> {
  return prisma.order.findMany({
    where: getWhereForTimeframe(timeframe),
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      userId: true,
      status: true,
      subtotalCents: true,
      taxCents: true,
      shippingCents: true,
      totalCents: true,
      createdAt: true,
      user: { select: { createdAt: true } },
      items: {
        select: {
          productName: true,
          priceCents: true,
          quantity: true,
          variant: {
            select: {
              product: {
                select: {
                  category: { select: { name: true } },
                  brand: { select: { name: true } },
                },
              },
            },
          },
        },
      },
    },
  });
}

async function getCustomersForTimeframe(timeframe: TimeframeValue) {
  return prisma.user.findMany({
    where: {
      role: "customer",
      ...getWhereForTimeframe(timeframe),
    },
    select: { id: true, createdAt: true },
  });
}

async function getInventoryDistribution(): Promise<DistributionPoint[]> {
  const variants = await prisma.productVariant.findMany({
    select: {
      stock: true,
      lowStockThreshold: true,
    },
  });

  const inStock = variants.filter(
    (variant) => variant.stock > variant.lowStockThreshold
  ).length;
  const lowStock = variants.filter(
    (variant) => variant.stock > 0 && variant.stock <= variant.lowStockThreshold
  ).length;
  const outOfStock = variants.filter((variant) => variant.stock === 0).length;

  return [
    {
      key: "inStock",
      label: "In Stock",
      value: inStock,
      fill: "var(--color-stock-in)",
    },
    {
      key: "lowStock",
      label: "Low Stock",
      value: lowStock,
      fill: "var(--color-stock-low)",
    },
    {
      key: "outOfStock",
      label: "Out Of Stock",
      value: outOfStock,
      fill: "var(--color-stock-out)",
    },
  ];
}

async function getInventoryRows(): Promise<InventoryRiskRow[]> {
  const variants = await prisma.productVariant.findMany({
    where: {
      stock: {
        lte: prisma.productVariant.fields.lowStockThreshold,
      },
    },
    orderBy: [{ stock: "asc" }, { updatedAt: "desc" }],
    take: 10,
    select: {
      sku: true,
      stock: true,
      lowStockThreshold: true,
      priceCents: true,
      product: { select: { name: true } },
    },
  });

  return variants.map((variant) => ({
    name: variant.product.name,
    sku: variant.sku,
    stock: variant.stock,
    threshold: variant.lowStockThreshold,
    inventoryValueCents: variant.stock * variant.priceCents,
  }));
}

function buildFinancialRows(
  orders: AnalyticsOrder[],
  timeframe: TimeframeValue
): FinancialBreakdownPoint[] {
  const rows = new Map<string, FinancialBreakdownPoint>();

  for (const order of orders) {
    if (!revenueStatuses.includes(order.status)) continue;

    const key = getBucketKey(order.createdAt, timeframe);
    const existing =
      rows.get(key) ??
      ({
        label: key,
        subtotalCents: 0,
        taxCents: 0,
        shippingCents: 0,
        totalCents: 0,
      } satisfies FinancialBreakdownPoint);

    existing.subtotalCents += order.subtotalCents;
    existing.taxCents += order.taxCents;
    existing.shippingCents += order.shippingCents;
    existing.totalCents += order.totalCents;
    rows.set(key, existing);
  }

  return [...rows.values()].sort((a, b) => a.label.localeCompare(b.label));
}

function buildCustomerSegments(orders: AnalyticsOrder[]): CustomerSegmentRow[] {
  const customers = new Map<string, { orders: number; revenueCents: number }>();

  for (const order of orders) {
    const existing = customers.get(order.userId) ?? {
      orders: 0,
      revenueCents: 0,
    };

    existing.orders += 1;
    if (revenueStatuses.includes(order.status)) {
      existing.revenueCents += order.totalCents;
    }
    customers.set(order.userId, existing);
  }

  const segments = [
    { name: "One-time", customers: 0, revenueCents: 0, orders: 0 },
    { name: "Repeat", customers: 0, revenueCents: 0, orders: 0 },
    { name: "High value", customers: 0, revenueCents: 0, orders: 0 },
  ];

  for (const customer of customers.values()) {
    const segment =
      customer.revenueCents >= 50000
        ? segments[2]
        : customer.orders > 1
          ? segments[1]
          : segments[0];

    segment.customers += 1;
    segment.orders += customer.orders;
    segment.revenueCents += customer.revenueCents;
  }

  return segments;
}

function getMetrics(
  orders: AnalyticsOrder[],
  customers: { id: string }[],
  inventory: DistributionPoint[],
  tab: AnalyticsTabValue
): AnalyticsMetric[] {
  const revenue = orders
    .filter((order) => revenueStatuses.includes(order.status))
    .reduce((total, order) => total + order.totalCents, 0);
  const units = orders.reduce(
    (total, order) =>
      total + order.items.reduce((itemTotal, item) => itemTotal + item.quantity, 0),
    0
  );
  const returns = orders.filter((order) => returnedStatuses.includes(order.status));
  const lowStock = inventory.find((item) => item.key === "lowStock")?.value ?? 0;
  const outOfStock = inventory.find((item) => item.key === "outOfStock")?.value ?? 0;
  const tax = orders.reduce((total, order) => total + order.taxCents, 0);
  const shipping = orders.reduce((total, order) => total + order.shippingCents, 0);

  const common = [
    { label: "Revenue", value: formatMoney(revenue), helper: "Confirmed sales" },
    { label: "Orders", value: formatNumber(orders.length), helper: "Placed orders" },
    {
      label: "Avg Order",
      value: formatMoney(orders.length ? Math.round(revenue / orders.length) : 0),
      helper: "Revenue per order",
    },
    { label: "Units Sold", value: formatNumber(units), helper: "Items purchased" },
  ];

  if (tab === "products") {
    return [
      common[0],
      common[3],
      { label: "Products Sold", value: formatNumber(units), helper: "Unit demand" },
      { label: "Return Orders", value: formatNumber(returns.length), helper: "Return flow" },
    ];
  }

  if (tab === "categories") {
    return [
      common[0],
      common[3],
      { label: "Category Orders", value: formatNumber(orders.length), helper: "Category demand" },
      common[2],
    ];
  }

  if (tab === "customers") {
    return [
      { label: "New Customers", value: formatNumber(customers.length), helper: "Joined in timeframe" },
      { label: "Ordering Customers", value: formatNumber(new Set(orders.map((order) => order.userId)).size), helper: "Customers with orders" },
      common[2],
      common[0],
    ];
  }

  if (tab === "inventory") {
    return [
      { label: "Low Stock SKUs", value: formatNumber(lowStock), helper: "At threshold" },
      { label: "Out Of Stock", value: formatNumber(outOfStock), helper: "Unavailable SKUs" },
      common[3],
      common[0],
    ];
  }

  if (tab === "financial") {
    return [
      common[0],
      { label: "Tax Collected", value: formatMoney(tax), helper: "Order tax total" },
      { label: "Shipping Revenue", value: formatMoney(shipping), helper: "Shipping charges" },
      { label: "Returns", value: formatNumber(returns.length), helper: "Return/refund orders" },
    ];
  }

  if (tab === "custom") {
    return [
      common[0],
      common[1],
      { label: "New Customers", value: formatNumber(customers.length), helper: "Joined in timeframe" },
      { label: "Stock Alerts", value: formatNumber(lowStock + outOfStock), helper: "Low or out" },
    ];
  }

  return common;
}

function exportFromMetrics(metrics: AnalyticsMetric[]): AnalyticsExportRow[] {
  return metrics.map((metric) => ({
    Metric: metric.label,
    Value: metric.value,
    Notes: metric.helper,
  }));
}

export async function getAnalyticsTabData(
  tab: AnalyticsTabValue,
  timeframe: TimeframeValue
): Promise<AnalyticsTabData> {
  const [orders, customers, inventoryDistribution, inventoryRows] =
    await Promise.all([
      getOrdersForTimeframe(timeframe),
      getCustomersForTimeframe(timeframe),
      getInventoryDistribution(),
      getInventoryRows(),
    ]);

  const trend = createTrend(orders, customers, timeframe);
  const productRows = rankBy(orders, (item) => item.productName);
  const categoryRows = rankBy(
    orders,
    (item) => item.variant?.product.category.name ?? "Unassigned"
  );
  const brandRows = rankBy(
    orders,
    (item) => item.variant?.product.brand.name ?? "Unassigned"
  );
  const financialRows = buildFinancialRows(orders, timeframe);
  const customerSegments = buildCustomerSegments(orders);
  const metrics = getMetrics(orders, customers, inventoryDistribution, tab);
  const orderDistributions = getOrderDistributions(orders);

  if (tab === "products") {
    return {
      tab,
      metrics,
      trend,
      distributions: orderDistributions,
      rankedRows: productRows,
      customerSegments: [],
      inventoryRows: [],
      financialRows: [],
      exportRows: productRows.map((row) => ({
        Product: row.name,
        Revenue: row.revenueCents / 100,
        Orders: row.orders,
        Units: row.units,
        "Average Order": row.averageOrderCents / 100,
      })),
    };
  }

  if (tab === "categories") {
    return {
      tab,
      metrics,
      trend,
      distributions: orderDistributions,
      rankedRows: categoryRows,
      customerSegments: [],
      inventoryRows: [],
      financialRows: [],
      exportRows: categoryRows.map((row) => ({
        Category: row.name,
        Revenue: row.revenueCents / 100,
        Orders: row.orders,
        Units: row.units,
      })),
    };
  }

  if (tab === "customers") {
    return {
      tab,
      metrics,
      trend,
      distributions: [],
      rankedRows: [],
      customerSegments,
      inventoryRows: [],
      financialRows: [],
      exportRows: customerSegments.map((row) => ({
        Segment: row.name,
        Customers: row.customers,
        Orders: row.orders,
        Revenue: row.revenueCents / 100,
      })),
    };
  }

  if (tab === "inventory") {
    return {
      tab,
      metrics,
      trend,
      distributions: inventoryDistribution,
      rankedRows: brandRows,
      customerSegments: [],
      inventoryRows,
      financialRows: [],
      exportRows: inventoryRows.map((row) => ({
        Product: row.name,
        SKU: row.sku,
        Stock: row.stock,
        Threshold: row.threshold,
        "Inventory Value": row.inventoryValueCents / 100,
      })),
    };
  }

  if (tab === "financial") {
    return {
      tab,
      metrics,
      trend,
      distributions: orderDistributions,
      rankedRows: [],
      customerSegments: [],
      inventoryRows: [],
      financialRows,
      exportRows: financialRows.map((row) => ({
        Period: row.label,
        Subtotal: row.subtotalCents / 100,
        Tax: row.taxCents / 100,
        Shipping: row.shippingCents / 100,
        Total: row.totalCents / 100,
      })),
    };
  }

  if (tab === "custom") {
    return {
      tab,
      metrics,
      trend,
      distributions: inventoryDistribution,
      rankedRows: productRows,
      customerSegments,
      inventoryRows,
      financialRows,
      exportRows: [
        ...exportFromMetrics(metrics),
        ...productRows.slice(0, 5).map((row) => ({
          Metric: `Top product: ${row.name}`,
          Value: row.revenueCents / 100,
          Notes: `${row.units} units`,
        })),
      ],
    };
  }

  return {
    tab,
    metrics,
    trend,
    distributions: orderDistributions,
    rankedRows: productRows.slice(0, 5),
    customerSegments,
    inventoryRows,
    financialRows,
    exportRows: exportFromMetrics(metrics),
  };
}
