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
import type {
  CustomerSegmentRow,
  FinancialBreakdownPoint,
  InventoryRiskRow,
  RankedMetricRow,
} from "@/lib/db/queries/analytics.queries";
import { formatCents } from "@/lib/utils/format";

export function RankedMetricsTable({
  title,
  description,
  rows,
}: {
  title: string;
  description: string;
  rows: RankedMetricRow[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Revenue</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Units</TableHead>
              <TableHead>Avg Order</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length > 0 ? (
              rows.map((row) => (
                <TableRow key={row.name}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell>{formatCents(row.revenueCents)}</TableCell>
                  <TableCell>{row.orders.toLocaleString("en-US")}</TableCell>
                  <TableCell>{row.units.toLocaleString("en-US")}</TableCell>
                  <TableCell>{formatCents(row.averageOrderCents)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No analytics rows for this timeframe.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function CustomerSegmentsTable({ rows }: { rows: CustomerSegmentRow[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Customer Segments</CardTitle>
        <CardDescription>Order frequency and revenue contribution.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Segment</TableHead>
              <TableHead>Customers</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Revenue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.name}>
                <TableCell className="font-medium">{row.name}</TableCell>
                <TableCell>{row.customers.toLocaleString("en-US")}</TableCell>
                <TableCell>{row.orders.toLocaleString("en-US")}</TableCell>
                <TableCell>{formatCents(row.revenueCents)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function InventoryRiskTable({ rows }: { rows: InventoryRiskRow[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Inventory Risk</CardTitle>
        <CardDescription>SKUs at or below their stock threshold.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Threshold</TableHead>
              <TableHead>Value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length > 0 ? (
              rows.map((row) => (
                <TableRow key={row.sku}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell>{row.sku}</TableCell>
                  <TableCell>{row.stock.toLocaleString("en-US")}</TableCell>
                  <TableCell>{row.threshold.toLocaleString("en-US")}</TableCell>
                  <TableCell>{formatCents(row.inventoryValueCents)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No low-stock SKUs right now.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function FinancialBreakdownTable({
  rows,
}: {
  rows: FinancialBreakdownPoint[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Financial Detail</CardTitle>
        <CardDescription>Revenue components by period.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Period</TableHead>
              <TableHead>Subtotal</TableHead>
              <TableHead>Tax</TableHead>
              <TableHead>Shipping</TableHead>
              <TableHead>Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length > 0 ? (
              rows.map((row) => (
                <TableRow key={row.label}>
                  <TableCell className="font-medium">{row.label}</TableCell>
                  <TableCell>{formatCents(row.subtotalCents)}</TableCell>
                  <TableCell>{formatCents(row.taxCents)}</TableCell>
                  <TableCell>{formatCents(row.shippingCents)}</TableCell>
                  <TableCell>{formatCents(row.totalCents)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No financial rows for this timeframe.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
