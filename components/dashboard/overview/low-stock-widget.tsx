import type { LowStockVariantRow } from "@/lib/db/queries/overview.queries";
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

interface LowStockWidgetProps {
  variants: LowStockVariantRow[];
}

export function LowStockWidget({ variants }: LowStockWidgetProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Low-Stock Alerts</CardTitle>
        <CardDescription>
          Variants at or below their configured stock threshold.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Color</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead className="text-right">Threshold</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {variants.length > 0 ? (
                variants.map((variant) => (
                  <TableRow key={variant.id}>
                    <TableCell className="font-medium">
                      {variant.productName}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {variant.sku}
                    </TableCell>
                    <TableCell>{variant.size}</TableCell>
                    <TableCell>{variant.color}</TableCell>
                    <TableCell className="text-right">
                      <Badge className="bg-stock-low-subtle text-stock-low">
                        {variant.stock}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {variant.lowStockThreshold}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No low-stock variants found.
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
