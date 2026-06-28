import type { Metadata } from "next";

import { AccountOrdersList } from "@/components/shop/account/account-orders-list";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getCustomerOrders } from "@/lib/db/queries/account.queries";

export const metadata: Metadata = {
  title: "Orders",
};

export default async function AccountOrdersPage() {
  const session = await requireAuth();
  requireRole(session, "customer");

  const orders = await getCustomerOrders(session.user.id);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Orders</h1>
        <p className="text-sm text-muted-foreground">
          Review your order history and open order details.
        </p>
      </div>
      <AccountOrdersList orders={orders} />
    </main>
  );
}
