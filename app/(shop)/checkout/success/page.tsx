import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { SearchParams } from "nuqs/server";

import { CheckoutSuccessCartSync } from "@/components/shop/checkout/checkout-success-cart-sync";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { syncCheckoutPayment } from "@/lib/db/actions/checkout.action";
import { getCheckoutSuccessOrder } from "@/lib/db/queries/checkout.queries";
import { noIndexMetadata } from "@/lib/seo/metadata";
import { formatCents } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: noIndexMetadata,
};

interface CheckoutSuccessPageProps {
  searchParams: Promise<SearchParams>;
}

export default async function CheckoutSuccessPage({
  searchParams,
}: CheckoutSuccessPageProps) {
  const session = await requireAuth();
  requireRole(session, "customer");

  const params = await searchParams;
  const orderId = typeof params.orderId === "string" ? params.orderId : null;

  if (!orderId) notFound();

  const syncedCartResult = await syncCheckoutPayment({ orderId });
  const order = await getCheckoutSuccessOrder(session.user.id, orderId);
  const emptyCart = syncedCartResult.success
    ? {
        ...syncedCartResult.data,
        items: [],
        itemCount: 0,
        subtotalCents: 0,
      }
    : {
        id: null,
        items: [],
        itemCount: 0,
        subtotalCents: 0,
      };

  if (!order) notFound();

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6">
      <CheckoutSuccessCartSync cart={emptyCart} />
      <Card>
        <CardHeader>
          <CardTitle>Order Confirmed</CardTitle>
          <CardDescription>
            Your payment has been submitted and your order is being processed.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="rounded-3xl border border-border p-4">
            <dl className="grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">Order ID</dt>
                <dd className="mt-1 font-medium text-foreground">{order.id}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Items</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {order.itemCount}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Total</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {formatCents(order.totalCents)}
                </dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="cursor-pointer">
              <Link href="/account/orders">View My Orders</Link>
            </Button>
            <Button asChild variant="outline" className="cursor-pointer">
              <Link href="/">Continue Shopping</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
