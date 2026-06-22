"use client";

import type { OrderRow } from "@/lib/db/queries/order.queries";
import { OrdersTable } from "@/components/dashboard/orders/orders-table";

interface OrdersManagerProps {
  orders: OrderRow[];
}

export function OrdersManager({ orders }: OrdersManagerProps) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-muted-foreground">
          Manage and track all store orders.
        </p>
      </div>

      <OrdersTable data={orders} />
    </section>
  );
}
