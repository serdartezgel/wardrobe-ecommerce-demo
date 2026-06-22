import { OrderStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";

export type CustomerRow = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  isSuspended: boolean;
  createdAt: Date;
  updatedAt: Date;
  orderCount: number;
  totalSpentCents: number;
  addressCount: number;
};

export type CustomerKpis = {
  totalCustomers: number;
  activeCustomers: number;
  suspendedCustomers: number;
  customerRevenueCents: number;
};

export type CustomerDetailOrder = {
  id: string;
  createdAt: Date;
  status: OrderStatus;
  itemCount: number;
  totalCents: number;
};

export type CustomerDetailAddress = {
  id: string;
  label: string | null;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

export type CustomerDetail = CustomerRow & {
  recentOrders: CustomerDetailOrder[];
  addresses: CustomerDetailAddress[];
};

const revenueStatuses: OrderStatus[] = [
  OrderStatus.CONFIRMED,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

export async function getCustomers(): Promise<CustomerRow[]> {
  const customers = await prisma.user.findMany({
    where: { role: "customer" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      isSuspended: true,
      createdAt: true,
      updatedAt: true,
      orders: {
        select: {
          status: true,
          totalCents: true,
        },
      },
      _count: {
        select: {
          addresses: true,
        },
      },
    },
  });

  return customers.map((customer) => toCustomerRow(customer));
}

export async function getCustomerKpis(): Promise<CustomerKpis> {
  const [totalCustomers, suspendedCustomers, revenue] = await Promise.all([
    prisma.user.count({ where: { role: "customer" } }),
    prisma.user.count({ where: { role: "customer", isSuspended: true } }),
    prisma.order.aggregate({
      where: {
        status: { in: revenueStatuses },
        user: { role: "customer" },
      },
      _sum: { totalCents: true },
    }),
  ]);

  return {
    totalCustomers,
    activeCustomers: totalCustomers - suspendedCustomers,
    suspendedCustomers,
    customerRevenueCents: revenue._sum.totalCents ?? 0,
  };
}

export async function getCustomerById(
  id: string
): Promise<CustomerDetail | null> {
  const customer = await prisma.user.findFirst({
    where: { id, role: "customer" },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      isSuspended: true,
      createdAt: true,
      updatedAt: true,
      orders: {
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          createdAt: true,
          status: true,
          totalCents: true,
          items: {
            select: {
              quantity: true,
            },
          },
        },
      },
      addresses: {
        orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
        select: {
          id: true,
          label: true,
          line1: true,
          line2: true,
          city: true,
          state: true,
          postalCode: true,
          country: true,
          isDefault: true,
        },
      },
      _count: {
        select: {
          addresses: true,
        },
      },
    },
  });

  if (!customer) return null;

  return {
    ...toCustomerRow(customer),
    recentOrders: customer.orders.map((order) => ({
      id: order.id,
      createdAt: order.createdAt,
      status: order.status,
      itemCount: order.items.reduce((total, item) => total + item.quantity, 0),
      totalCents: order.totalCents,
    })),
    addresses: customer.addresses,
  };
}

function toCustomerRow(customer: {
  id: string;
  name: string;
  email: string;
  image: string | null;
  isSuspended: boolean;
  createdAt: Date;
  updatedAt: Date;
  orders: { status: OrderStatus; totalCents: number }[];
  _count: { addresses: number };
}): CustomerRow {
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    image: customer.image,
    isSuspended: customer.isSuspended,
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt,
    orderCount: customer.orders.length,
    totalSpentCents: customer.orders
      .filter((order) => revenueStatuses.includes(order.status))
      .reduce((total, order) => total + order.totalCents, 0),
    addressCount: customer._count.addresses,
  };
}
