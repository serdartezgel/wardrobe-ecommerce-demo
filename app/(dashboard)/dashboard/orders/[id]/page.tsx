import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  CalendarIcon,
  CreditCardIcon,
  MailIcon,
  MapPinIcon,
  PackageIcon,
  ReceiptTextIcon,
  UserIcon,
} from "lucide-react";

import { OrderLineItemsTable } from "@/components/dashboard/orders/order-line-items-table";
import { OrderStatusActions } from "@/components/dashboard/orders/order-status-actions";
import { OrderStatusBadge } from "@/components/dashboard/orders/order-status-badge";
import { OrderTimeline } from "@/components/dashboard/orders/order-timeline";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getOrderById } from "@/lib/db/queries/order.queries";
import { formatCents, formatDate, truncateText } from "@/lib/utils/format";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Order Detail",
};

export default async function OrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) notFound();

  const role = session.user.role === "admin" ? "admin" : "staff";
  const addressLines = [
    order.address.line1,
    order.address.line2,
    [order.address.city, order.address.state, order.address.postalCode]
      .filter(Boolean)
      .join(", "),
    order.address.country,
  ].filter(Boolean);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2">
          <Button asChild variant="ghost" className="w-fit cursor-pointer px-0">
            <Link href="/dashboard/orders">
              <ArrowLeftIcon data-icon="inline-start" />
              Back to Orders
            </Link>
          </Button>
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-heading text-2xl font-semibold">
                Order {truncateText(order.id, 12)}
              </h1>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-sm text-muted-foreground">
              Placed {formatDate(order.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-1 text-sm text-muted-foreground lg:text-right">
          <span>Stripe session</span>
          <span className="font-medium text-foreground">
            {order.paymentIntentId ?? "Not attached"}
          </span>
        </div>
      </div>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon data-icon="inline-start" />
              Customer
            </CardTitle>
            <CardDescription>Purchaser details</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <p className="font-medium">{order.customerName}</p>
            <p className="flex items-center gap-2 text-muted-foreground">
              <MailIcon data-icon="inline-start" />
              {order.customerEmail}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPinIcon data-icon="inline-start" />
              Delivery Address
            </CardTitle>
            <CardDescription>Snapshot captured at checkout</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1 text-sm">
            <p className="font-medium">{order.address.name}</p>
            {addressLines.map((line) => (
              <p key={line} className="text-muted-foreground">
                {line}
              </p>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PackageIcon data-icon="inline-start" />
              Fulfillment
            </CardTitle>
            <CardDescription>Order handling snapshot</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Items</span>
              <span className="font-medium">
                {order.itemCount.toLocaleString("en-US")}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Shipping</span>
              <span className="font-medium">
                {order.shippingMethod ?? "Standard"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-muted-foreground">
                <CalendarIcon data-icon="inline-start" />
                Last updated
              </span>
              <span className="font-medium">{formatDate(order.updatedAt)}</span>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Line Items</CardTitle>
              <CardDescription>
                Product snapshots from the order placement time.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <OrderLineItemsTable items={order.items} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status Timeline</CardTitle>
              <CardDescription>
                Derived from the current order status and timestamps.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <OrderTimeline
                status={order.status}
                createdAt={order.createdAt}
                updatedAt={order.updatedAt}
              />
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ReceiptTextIcon data-icon="inline-start" />
                Totals
              </CardTitle>
              <CardDescription>Stored checkout calculation</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCents(order.subtotalCents)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Shipping</span>
                <span>{formatCents(order.shippingCents)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Tax</span>
                <span>{formatCents(order.taxCents)}</span>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-border pt-3 font-medium">
                <span>Total</span>
                <span>{formatCents(order.totalCents)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCardIcon data-icon="inline-start" />
                Payment
              </CardTitle>
              <CardDescription>Stripe test-mode reference</CardDescription>
            </CardHeader>
            <CardContent className="text-sm">
              <p className="break-all text-muted-foreground">
                {order.paymentIntentId ?? "No Stripe session recorded."}
              </p>
            </CardContent>
          </Card>

          <OrderStatusActions
            orderId={order.id}
            status={order.status}
            role={role}
          />
        </div>
      </section>
    </main>
  );
}
