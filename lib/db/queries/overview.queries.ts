import { OrderStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";

export type DashboardKpis = {
  revenueCents: number;
  totalOrders: number;
  activeProducts: number;
  registeredCustomers: number;
};

export type RecentOrderRow = {
  id: string;
  customerName: string;
  createdAt: Date;
  status: OrderStatus;
  totalCents: number;
};

export type LowStockVariantRow = {
  id: string;
  productName: string;
  sku: string;
  size: string;
  color: string;
  stock: number;
  lowStockThreshold: number;
};

const revenueStatuses: OrderStatus[] = [
  OrderStatus.CONFIRMED,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

function getCurrentMonthRange(): { start: Date; end: Date } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  return { start, end };
}

export async function getDashboardKpis(): Promise<DashboardKpis> {
  const { start, end } = getCurrentMonthRange();
  const currentMonthWhere = {
    createdAt: {
      gte: start,
      lt: end,
    },
  };

  const [revenue, totalOrders, activeProducts, registeredCustomers] =
    await Promise.all([
      prisma.order.aggregate({
        where: {
          ...currentMonthWhere,
          status: { in: revenueStatuses },
        },
        _sum: { totalCents: true },
      }),
      prisma.order.count({ where: currentMonthWhere }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.user.count({ where: { role: "customer" } }),
    ]);

  return {
    revenueCents: revenue._sum.totalCents ?? 0,
    totalOrders,
    activeProducts,
    registeredCustomers,
  };
}

export async function getRecentOrders(): Promise<RecentOrderRow[]> {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 6,
    select: {
      id: true,
      createdAt: true,
      status: true,
      totalCents: true,
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  return orders.map((order) => ({
    id: order.id,
    customerName: order.user.name || order.user.email,
    createdAt: order.createdAt,
    status: order.status,
    totalCents: order.totalCents,
  }));
}

export async function getLowStockVariants(): Promise<LowStockVariantRow[]> {
  const variants = await prisma.productVariant.findMany({
    where: {
      stock: {
        lte: prisma.productVariant.fields.lowStockThreshold,
      },
    },
    orderBy: [{ stock: "asc" }, { updatedAt: "desc" }],
    take: 8,
    select: {
      id: true,
      sku: true,
      size: true,
      color: true,
      stock: true,
      lowStockThreshold: true,
      product: {
        select: {
          name: true,
        },
      },
    },
  });

  return variants.map((variant) => ({
    id: variant.id,
    productName: variant.product.name,
    sku: variant.sku,
    size: variant.size,
    color: variant.color,
    stock: variant.stock,
    lowStockThreshold: variant.lowStockThreshold,
  }));
}
