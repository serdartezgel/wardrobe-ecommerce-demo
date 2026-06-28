import Link from "next/link";
import { EyeIcon, PackageIcon } from "lucide-react";

import { AccountOrderStatusBadge } from "@/components/shop/account/account-order-status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { CustomerOrderRow } from "@/lib/db/queries/account.queries";
import { formatCents, formatDate, truncateText } from "@/lib/utils/format";

interface AccountOrdersListProps {
  orders: CustomerOrderRow[];
}

export function AccountOrdersList({ orders }: AccountOrdersListProps) {
  if (orders.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        You have not placed any orders yet.
      </p>
    );
  }

  return (
    <div className="grid gap-4">
      {orders.map((order) => (
        <Card key={order.id}>
          <CardHeader>
            <CardTitle className="flex min-w-0 items-center gap-2">
              <PackageIcon data-icon="inline-start" />
              <span>Order {truncateText(order.id, 12)}</span>
            </CardTitle>
            <CardDescription>
              Placed {formatDate(order.createdAt)} · Updated{" "}
              {formatDate(order.updatedAt)}
            </CardDescription>
            <CardAction>
              <AccountOrderStatusBadge status={order.status} />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="grid gap-2 text-sm sm:grid-cols-2 sm:gap-x-8">
              <p>
                <span className="text-muted-foreground">Items: </span>
                <span className="font-medium">
                  {order.itemCount.toLocaleString("en-US")}
                </span>
              </p>
              <p>
                <span className="text-muted-foreground">Total: </span>
                <span className="font-medium">{formatCents(order.totalCents)}</span>
              </p>
            </div>
            <Button asChild variant="outline" className="cursor-pointer">
              <Link href={`/account/orders/${order.id}`}>
                <EyeIcon data-icon="inline-start" />
                View
              </Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
