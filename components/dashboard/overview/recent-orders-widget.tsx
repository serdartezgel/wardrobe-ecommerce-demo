import { OrderStatus } from "@/generated/prisma/client";
import type { RecentOrderRow } from "@/lib/db/queries/overview.queries";
import { cn } from "@/lib/utils";
import { formatCents, formatDate, truncateText } from "@/lib/utils/format";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface RecentOrdersWidgetProps {
  orders: RecentOrderRow[];
}

const orderStatusClasses: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: "bg-order-pending-subtle text-order-pending",
  [OrderStatus.CONFIRMED]: "bg-order-confirmed-subtle text-order-confirmed",
  [OrderStatus.PROCESSING]:
    "bg-order-processing-subtle text-order-processing",
  [OrderStatus.SHIPPED]: "bg-order-shipped-subtle text-order-shipped",
  [OrderStatus.DELIVERED]: "bg-order-delivered-subtle text-order-delivered",
  [OrderStatus.CANCELLED]: "bg-order-cancelled-subtle text-order-cancelled",
  [OrderStatus.RETURN_REQUESTED]:
    "bg-order-return-requested-subtle text-order-return-requested",
  [OrderStatus.RETURN_APPROVED]:
    "bg-order-return-approved-subtle text-order-return-approved",
  [OrderStatus.RETURN_REJECTED]:
    "bg-order-return-rejected-subtle text-order-return-rejected",
  [OrderStatus.REFUNDED]: "bg-order-refunded-subtle text-order-refunded",
};

function formatStatus(status: OrderStatus): string {
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function RecentOrdersWidget({ orders }: RecentOrdersWidgetProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Orders</CardTitle>
        <CardDescription>
          Latest customer orders across the storefront.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length > 0 ? (
                orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      {truncateText(order.id, 12)}
                    </TableCell>
                    <TableCell>{order.customerName}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={cn(orderStatusClasses[order.status])}
                      >
                        {formatStatus(order.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCents(order.totalCents)}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No recent orders found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
