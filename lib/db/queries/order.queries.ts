import { OrderStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";

export type OrderRow = {
  id: string;
  customerName: string;
  customerEmail: string;
  createdAt: Date;
  updatedAt: Date;
  status: OrderStatus;
  itemCount: number;
  totalCents: number;
};

export type OrderKpis = {
  totalOrders: number;
  openOrders: number;
  returnRequests: number;
  confirmedRevenueCents: number;
};

export type OrderAddressSnapshot = {
  name: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type OrderDetailItem = {
  id: string;
  productName: string;
  variantLabel: string;
  priceCents: number;
  quantity: number;
  imageUrl: string;
};

export type OrderDetail = OrderRow & {
  paymentIntentId: string | null;
  shippingMethod: string | null;
  shippingCents: number;
  taxCents: number;
  subtotalCents: number;
  address: OrderAddressSnapshot;
  items: OrderDetailItem[];
};

const openOrderStatuses: OrderStatus[] = [
  OrderStatus.PENDING,
  OrderStatus.CONFIRMED,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
];

const revenueStatuses: OrderStatus[] = [
  OrderStatus.CONFIRMED,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

export async function getOrders(): Promise<OrderRow[]> {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      updatedAt: true,
      status: true,
      totalCents: true,
      user: {
        select: {
          name: true,
          email: true,
        },
      },
      items: {
        select: {
          quantity: true,
        },
      },
    },
  });

  return orders.map((order) => ({
    id: order.id,
    customerName: order.user.name || order.user.email,
    customerEmail: order.user.email,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    status: order.status,
    itemCount: order.items.reduce((total, item) => total + item.quantity, 0),
    totalCents: order.totalCents,
  }));
}

export async function getOrderKpis(): Promise<OrderKpis> {
  const [totalOrders, openOrders, returnRequests, revenue] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: { in: openOrderStatuses } } }),
    prisma.order.count({ where: { status: OrderStatus.RETURN_REQUESTED } }),
    prisma.order.aggregate({
      where: { status: { in: revenueStatuses } },
      _sum: { totalCents: true },
    }),
  ]);

  return {
    totalOrders,
    openOrders,
    returnRequests,
    confirmedRevenueCents: revenue._sum.totalCents ?? 0,
  };
}

export async function getOrderById(id: string): Promise<OrderDetail | null> {
  const order = await prisma.order.findUnique({
    where: { id },
    select: {
      id: true,
      createdAt: true,
      updatedAt: true,
      status: true,
      addressSnapshot: true,
      paymentIntentId: true,
      shippingMethod: true,
      shippingCents: true,
      taxCents: true,
      subtotalCents: true,
      totalCents: true,
      user: {
        select: {
          name: true,
          email: true,
        },
      },
      items: {
        orderBy: { id: "asc" },
        select: {
          id: true,
          productName: true,
          variantLabel: true,
          priceCents: true,
          quantity: true,
          imageUrl: true,
        },
      },
    },
  });

  if (!order) return null;

  return {
    id: order.id,
    customerName: order.user.name || order.user.email,
    customerEmail: order.user.email,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    status: order.status,
    itemCount: order.items.reduce((total, item) => total + item.quantity, 0),
    totalCents: order.totalCents,
    paymentIntentId: order.paymentIntentId,
    shippingMethod: order.shippingMethod,
    shippingCents: order.shippingCents,
    taxCents: order.taxCents,
    subtotalCents: order.subtotalCents,
    address: parseAddressSnapshot(order.addressSnapshot),
    items: order.items,
  };
}

function parseAddressSnapshot(snapshot: string): OrderAddressSnapshot {
  try {
    const parsed = JSON.parse(snapshot) as Partial<OrderAddressSnapshot>;

    return {
      name: parsed.name ?? "Unknown recipient",
      line1: parsed.line1 ?? "",
      line2: parsed.line2 ?? null,
      city: parsed.city ?? "",
      state: parsed.state ?? "",
      postalCode: parsed.postalCode ?? "",
      country: parsed.country ?? "",
    };
  } catch {
    return {
      name: "Unknown recipient",
      line1: snapshot,
      line2: null,
      city: "",
      state: "",
      postalCode: "",
      country: "",
    };
  }
}
