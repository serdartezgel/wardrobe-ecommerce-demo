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

import type { InventoryRow } from "@/lib/db/queries/inventory.queries";
import { getInventoryStockStatus } from "@/lib/utils/inventory";
import { formatCents, formatDate } from "@/lib/utils/format";
import { DataTable } from "@/components/shared/data-table/data-table";
import { InventoryStockCell } from "@/components/dashboard/inventory/inventory-stock-cell";
import { InventoryStockStatusBadge } from "@/components/dashboard/inventory/inventory-stock-status-badge";

interface InventoryTableProps {
  data: InventoryRow[];
}

const nativeSelectClassName =
  "h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

const inventoryGlobalFilter: FilterFn<InventoryRow> = (
  row,
  _columnId,
  value
) => {
  const search = String(value ?? "")
    .trim()
    .toLowerCase();

  if (!search) return true;

  const status = getInventoryStockStatus(
    row.original.stock,
    row.original.lowStockThreshold
  );
  const statusLabel =
    status === "out" ? "out of stock" : status === "low" ? "low stock" : "in stock";

  return [
    row.original.productName,
    row.original.productSlug,
    row.original.brandName,
    row.original.categoryName,
    row.original.sku,
    row.original.size,
    row.original.color,
    row.original.stock.toString(),
    row.original.lowStockThreshold.toString(),
    formatCents(row.original.priceCents),
    statusLabel,
    formatDate(row.original.updatedAt),
  ].some((item) => item.toLowerCase().includes(search));
};

function getUniqueOptions(
  data: InventoryRow[],
  key: "brandName" | "categoryName"
): string[] {
  return Array.from(new Set(data.map((variant) => variant[key]))).sort();
}

export function InventoryTable({ data }: InventoryTableProps) {
  "use no memo";

  const [sorting, setSorting] = useState<SortingState>([
    { id: "updatedAt", desc: true },
  ]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const brandOptions = useMemo(() => getUniqueOptions(data, "brandName"), [data]);
  const categoryOptions = useMemo(
    () => getUniqueOptions(data, "categoryName"),
    [data]
  );

  const columns = useMemo<ColumnDef<InventoryRow>[]>(
    () => [
      {
        accessorKey: "productName",
        header: "Product",
        meta: { label: "Product" },
        cell: ({ row }) => (
          <div className="flex min-w-64 flex-col gap-1">
            <span className="font-medium">{row.original.productName}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.productSlug}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "sku",
        header: "SKU",
        meta: { label: "SKU" },
        cell: ({ row }) => <span className="font-medium">{row.original.sku}</span>,
      },
      {
        accessorKey: "brandName",
        header: "Brand",
        meta: { label: "Brand" },
      },
      {
        accessorKey: "categoryName",
        header: "Category",
        meta: { label: "Category" },
      },
      {
        accessorKey: "size",
        header: "Size",
        meta: { label: "Size" },
      },
      {
        accessorKey: "color",
        header: "Color",
        meta: { label: "Color" },
      },
      {
        accessorKey: "stock",
        header: "Stock",
        meta: { label: "Stock" },
        cell: ({ row }) => (
          <InventoryStockCell
            variantId={row.original.id}
            sku={row.original.sku}
            stock={row.original.stock}
          />
        ),
      },
      {
        accessorKey: "lowStockThreshold",
        header: "Threshold",
        meta: { label: "Threshold" },
        cell: ({ row }) =>
          row.original.lowStockThreshold.toLocaleString("en-US"),
      },
      {
        id: "stockStatus",
        header: "Status",
        meta: { label: "Status" },
        accessorFn: (row) =>
          getInventoryStockStatus(row.stock, row.lowStockThreshold),
        cell: ({ row }) => (
          <InventoryStockStatusBadge
            status={getInventoryStockStatus(
              row.original.stock,
              row.original.lowStockThreshold
            )}
          />
        ),
      },
      {
        accessorKey: "priceCents",
        header: "Price",
        meta: { label: "Price" },
        cell: ({ row }) => formatCents(row.original.priceCents),
      },
      {
        accessorKey: "updatedAt",
        header: "Updated",
        meta: { label: "Updated" },
        cell: ({ row }) => formatDate(row.original.updatedAt),
      },
    ],
    []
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
    globalFilterFn: inventoryGlobalFilter,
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
            value={
              (table.getColumn("stockStatus")?.getFilterValue() as string) ??
              ""
            }
            onChange={(event) => {
              table.setPageIndex(0);
              table
                .getColumn("stockStatus")
                ?.setFilterValue(event.target.value || undefined);
            }}
            className={nativeSelectClassName}
            aria-label="Filter by stock status"
          >
            <option value="">All stock statuses</option>
            <option value="in">In stock</option>
            <option value="low">Low stock</option>
            <option value="out">Out of stock</option>
          </select>
          <select
            value={
              (table.getColumn("brandName")?.getFilterValue() as string) ?? ""
            }
            onChange={(event) => {
              table.setPageIndex(0);
              table
                .getColumn("brandName")
                ?.setFilterValue(event.target.value || undefined);
            }}
            className={nativeSelectClassName}
            aria-label="Filter by brand"
          >
            <option value="">All brands</option>
            {brandOptions.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
          <select
            value={
              (table.getColumn("categoryName")?.getFilterValue() as string) ??
              ""
            }
            onChange={(event) => {
              table.setPageIndex(0);
              table
                .getColumn("categoryName")
                ?.setFilterValue(event.target.value || undefined);
            }}
            className={nativeSelectClassName}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </>
      }
    />
  );
}
