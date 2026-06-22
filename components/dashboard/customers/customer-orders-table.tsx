import Link from "next/link";

import { OrderStatusBadge } from "@/components/dashboard/orders/order-status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { CustomerDetailOrder } from "@/lib/db/queries/customer.queries";
import { formatCents, formatDate, truncateText } from "@/lib/utils/format";

interface CustomerOrdersTableProps {
  orders: CustomerDetailOrder[];
}

export function CustomerOrdersTable({ orders }: CustomerOrdersTableProps) {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Items</TableHead>
            <TableHead>Total</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length > 0 ? (
            orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">
                  {truncateText(order.id, 12)}
                </TableCell>
                <TableCell>{formatDate(order.createdAt)}</TableCell>
                <TableCell>
                  <OrderStatusBadge status={order.status} />
                </TableCell>
                <TableCell>{order.itemCount.toLocaleString("en-US")}</TableCell>
                <TableCell className="font-medium">
                  {formatCents(order.totalCents)}
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="ghost" className="cursor-pointer">
                    <Link href={`/dashboard/orders/${order.id}`}>View</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={6}
                className="h-24 text-center text-muted-foreground"
              >
                No orders found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
