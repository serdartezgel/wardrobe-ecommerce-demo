import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  CalendarIcon,
  MailIcon,
  MapPinIcon,
  ReceiptTextIcon,
  ShieldIcon,
  ShoppingBagIcon,
  UserIcon,
} from "lucide-react";

import { CustomerAddressList } from "@/components/dashboard/customers/customer-address-list";
import { CustomerDetailActions } from "@/components/dashboard/customers/customer-detail-actions";
import { CustomerOrdersTable } from "@/components/dashboard/customers/customer-orders-table";
import { CustomerStatusBadge } from "@/components/dashboard/customers/customer-status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getCustomerById } from "@/lib/db/queries/customer.queries";
import { formatCents, formatDate } from "@/lib/utils/format";

interface CustomerDetailPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Customer Detail",
};

export default async function CustomerDetailPage({
  params,
}: CustomerDetailPageProps) {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const { id } = await params;
  const customer = await getCustomerById(id);

  if (!customer) notFound();

  const role = session.user.role === "admin" ? "admin" : "staff";

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2">
          <Button asChild variant="ghost" className="w-fit cursor-pointer px-0">
            <Link href="/dashboard/customers">
              <ArrowLeftIcon data-icon="inline-start" />
              Back to Customers
            </Link>
          </Button>
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-heading text-2xl font-semibold">
                {customer.name}
              </h1>
              <CustomerStatusBadge isSuspended={customer.isSuspended} />
            </div>
            <p className="text-sm text-muted-foreground">
              Customer since {formatDate(customer.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-1 text-sm text-muted-foreground lg:text-right">
          <span>Total spent</span>
          <span className="font-medium text-foreground">
            {formatCents(customer.totalSpentCents)}
          </span>
        </div>
      </div>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon data-icon="inline-start" />
              Profile
            </CardTitle>
            <CardDescription>Customer account details.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div className="flex items-center gap-2">
              <MailIcon data-icon="inline-start" />
              <span>{customer.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldIcon data-icon="inline-start" />
              <span>Customer</span>
            </div>
            <div className="flex items-center gap-2">
              <CalendarIcon data-icon="inline-start" />
              <span>Updated {formatDate(customer.updatedAt)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBagIcon data-icon="inline-start" />
              Activity
            </CardTitle>
            <CardDescription>Orders and saved addresses.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <div className="flex flex-col gap-1">
              <span className="text-sm text-muted-foreground">Orders</span>
              <span className="font-heading text-3xl font-semibold">
                {customer.orderCount.toLocaleString("en-US")}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm text-muted-foreground">Addresses</span>
              <span className="font-heading text-3xl font-semibold">
                {customer.addressCount.toLocaleString("en-US")}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ReceiptTextIcon data-icon="inline-start" />
              Account Actions
            </CardTitle>
            <CardDescription>
              Admin controls preserve order history.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CustomerDetailActions customer={customer} role={role} />
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-xl font-semibold">Recent Orders</h2>
          <p className="text-sm text-muted-foreground">
            Last 10 orders placed by this customer.
          </p>
        </div>
        <CustomerOrdersTable orders={customer.recentOrders} />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="flex items-center gap-2 font-heading text-xl font-semibold">
            <MapPinIcon data-icon="inline-start" />
            Saved Addresses
          </h2>
          <p className="text-sm text-muted-foreground">
            Delivery addresses stored on the customer account.
          </p>
        </div>
        <CustomerAddressList addresses={customer.addresses} />
      </section>
    </main>
  );
}
