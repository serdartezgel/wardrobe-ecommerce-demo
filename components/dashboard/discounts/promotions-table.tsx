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

import type { PromotionRow } from "@/lib/db/queries/discount.queries";
import { formatDate } from "@/lib/utils/format";
import { DataTable } from "@/components/shared/data-table/data-table";
import {
  formatDiscountValue,
  formatUsage,
} from "@/components/dashboard/discounts/discount-format";
import { DiscountStatusBadge } from "@/components/dashboard/discounts/discount-status-badge";
import { DiscountTypeBadge } from "@/components/dashboard/discounts/discount-type-badge";
import { PromotionRowActions } from "@/components/dashboard/discounts/promotion-row-actions";

interface PromotionsTableProps {
  data: PromotionRow[];
  onEdit: (promotion: PromotionRow) => void;
  onDelete: (promotion: PromotionRow) => void;
}

const nativeSelectClassName =
  "h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

const promotionGlobalFilter: FilterFn<PromotionRow> = (
  row,
  _columnId,
  value
) => {
  const search = String(value ?? "")
    .trim()
    .toLowerCase();

  if (!search) return true;

  return [
    row.original.name,
    row.original.code ?? "",
    row.original.type,
    row.original.discountType ?? "",
    row.original.scopeSummary,
    row.original.isActive ? "active" : "inactive",
    formatDate(row.original.validFrom),
    formatDate(row.original.validUntil),
  ].some((item) => item.toLowerCase().includes(search));
};

export function PromotionsTable({
  data,
  onEdit,
  onDelete,
}: PromotionsTableProps) {
  "use no memo";

  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columns = useMemo<ColumnDef<PromotionRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        meta: { label: "Name" },
        cell: ({ row }) => (
          <div className="flex min-w-56 flex-col gap-1">
            <span className="font-medium">{row.original.name}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.code ?? "No code"}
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
        id: "discount",
        header: "Discount",
        meta: { label: "Discount" },
        accessorFn: (row) =>
          row.type === "FREE_SHIPPING"
            ? "Free shipping"
            : formatDiscountValue(row.discountType, row.discountValueCents),
      },
      {
        accessorKey: "scopeSummary",
        header: "Scope",
        meta: { label: "Scope" },
        cell: ({ row }) => (
          <span className="line-clamp-2 min-w-52 text-muted-foreground">
            {row.original.scopeSummary}
          </span>
        ),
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
          <PromotionRowActions
            promotion={row.original}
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
    globalFilterFn: promotionGlobalFilter,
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
            aria-label="Filter by promotion type"
            className={nativeSelectClassName}
            value={(table.getColumn("type")?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table
                .getColumn("type")
                ?.setFilterValue(event.target.value || undefined)
            }
          >
            <option value="">All types</option>
            <option value="PRODUCT_DISCOUNT">Product Discount</option>
            <option value="FREE_SHIPPING">Free Shipping</option>
            <option value="CART_DISCOUNT">Cart Discount</option>
          </select>
          <select
            aria-label="Filter by promotion status"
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
