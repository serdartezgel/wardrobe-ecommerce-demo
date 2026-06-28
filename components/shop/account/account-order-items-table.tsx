import Image from "next/image";
import { ImageIcon } from "lucide-react";

import type { AccountOrderItem } from "@/lib/db/queries/account.queries";
import { formatCents } from "@/lib/utils/format";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface AccountOrderItemsTableProps {
  items: AccountOrderItem[];
}

export function AccountOrderItemsTable({ items }: AccountOrderItemsTableProps) {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Variant</TableHead>
              <TableHead className="text-right">Unit</TableHead>
              <TableHead className="text-right">Qty</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="flex min-w-64 items-center gap-3">
                    <div className="flex size-14 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={`${item.productName} thumbnail`}
                          width={56}
                          height={56}
                          unoptimized
                          className="size-full object-cover"
                        />
                      ) : (
                        <ImageIcon
                          className="text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <span className="font-medium">{item.productName}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {item.variantLabel}
                </TableCell>
                <TableCell className="text-right">
                  {formatCents(item.priceCents)}
                </TableCell>
                <TableCell className="text-right">
                  {item.quantity.toLocaleString("en-US")}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatCents(item.priceCents * item.quantity)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
