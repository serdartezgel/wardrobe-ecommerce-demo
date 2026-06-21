"use client";
"use no memo";

import { useMemo, useState } from "react";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type FilterFn,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";

import type { CouponRow } from "@/lib/db/queries/discount.queries";
import { formatDate } from "@/lib/utils/format";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table/data-table";
import { CouponRowActions } from "@/components/dashboard/discounts/coupon-row-actions";
import {
  formatDiscountValue,
  formatUsage,
} from "@/components/dashboard/discounts/discount-format";
import { DiscountStatusBadge } from "@/components/dashboard/discounts/discount-status-badge";
import { DiscountTypeBadge } from "@/components/dashboard/discounts/discount-type-badge";

interface CouponsTableProps {
  data: CouponRow[];
  onEdit: (coupon: CouponRow) => void;
  onDelete: (coupon: CouponRow) => void;
}

const nativeSelectClassName =
  "h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

const couponGlobalFilter: FilterFn<CouponRow> = (row, _columnId, value) => {
  const search = String(value ?? "")
    .trim()
    .toLowerCase();

  if (!search) return true;

  return [
    row.original.code,
    row.original.type,
    formatDiscountValue(row.original.type, row.original.valueCents),
    row.original.collectionNames.join(" "),
    row.original.isActive ? "active" : "inactive",
    formatDate(row.original.validFrom),
    formatDate(row.original.validUntil),
  ].some((item) => item.toLowerCase().includes(search));
};

export function CouponsTable({
  data,
  onEdit,
  onDelete,
}: CouponsTableProps) {
  "use no memo";

  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columns = useMemo<ColumnDef<CouponRow>[]>(
    () => [
      {
        accessorKey: "code",
        header: "Code",
        meta: { label: "Code" },
        cell: ({ row }) => (
          <div className="flex min-w-40 flex-col gap-1">
            <span className="font-medium">{row.original.code}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.collectionNames.length > 0
                ? `${row.original.collectionNames.length} collection scopes`
                : "Storewide"}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "type",
        header: "Type",
        meta: { label: "Type" },
        cell: ({ row }) => <DiscountTypeBadge type={row.original.type} />,
      },
      {
        id: "value",
        header: "Value",
        meta: { label: "Value" },
        accessorFn: (row) => formatDiscountValue(row.type, row.valueCents),
      },
      {
        id: "minimum",
        header: "Minimum",
        meta: { label: "Minimum" },
        accessorFn: (row) =>
          row.minPurchaseCents === null
            ? "None"
            : formatDiscountValue("FIXED_AMOUNT", row.minPurchaseCents),
      },
      {
        id: "usage",
        header: "Usage",
        meta: { label: "Usage" },
        accessorFn: (row) => formatUsage(row.usageCount, row.usageLimit),
      },
      {
        id: "validDates",
        header: "Valid Dates",
        meta: { label: "Valid Dates" },
        cell: ({ row }) => (
          <div className="flex min-w-44 flex-col gap-1">
            <span>{formatDate(row.original.validFrom)}</span>
            <span className="text-xs text-muted-foreground">
              to {formatDate(row.original.validUntil)}
            </span>
          </div>
        ),
      },
      {
        id: "activeStatus",
        accessorFn: (row) => (row.isActive ? "active" : "inactive"),
        header: "Status",
        meta: { label: "Status" },
        cell: ({ row }) => (
          <DiscountStatusBadge isActive={row.original.isActive} />
        ),
      },
      {
        id: "collections",
        header: "Scope",
        meta: { label: "Scope" },
        cell: ({ row }) => (
          <Badge variant="secondary">
            {row.original.collectionNames.length > 0
              ? `${row.original.collectionNames.length} collections`
              : "Storewide"}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Created",
        meta: { label: "Created" },
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: "actions",
        header: "",
        enableHiding: false,
        cell: ({ row }) => (
          <CouponRowActions
            coupon={row.original}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ),
      },
    ],
    [onDelete, onEdit]
  );
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      columnFilters,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: couponGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 20 } },
  });

  return (
    <DataTable
      table={table}
      toolbarFilters={
        <>
          <select
            aria-label="Filter by coupon type"
            className={nativeSelectClassName}
            value={(table.getColumn("type")?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table
                .getColumn("type")
                ?.setFilterValue(event.target.value || undefined)
            }
          >
            <option value="">All types</option>
            <option value="PERCENTAGE">Percentage</option>
            <option value="FIXED_AMOUNT">Fixed Amount</option>
          </select>
          <select
            aria-label="Filter by coupon status"
            className={nativeSelectClassName}
            value={
              (table.getColumn("activeStatus")?.getFilterValue() as string) ??
              ""
            }
            onChange={(event) =>
              table
                .getColumn("activeStatus")
                ?.setFilterValue(event.target.value || undefined)
            }
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </>
      }
    />
  );
}
