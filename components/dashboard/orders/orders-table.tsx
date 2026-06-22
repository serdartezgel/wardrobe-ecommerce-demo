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

import type { OrderRow } from "@/lib/db/queries/order.queries";
import { formatCents, formatDate, truncateText } from "@/lib/utils/format";
import { DataTable } from "@/components/shared/data-table/data-table";
import { OrderRowActions } from "@/components/dashboard/orders/order-row-actions";
import { OrderStatusBadge } from "@/components/dashboard/orders/order-status-badge";

interface OrdersTableProps {
  data: OrderRow[];
}

const nativeSelectClassName =
  "h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

const orderGlobalFilter: FilterFn<OrderRow> = (row, _columnId, value) => {
  const search = String(value ?? "")
    .trim()
    .toLowerCase();

  if (!search) return true;

  return [
    row.original.id,
    row.original.customerName,
    row.original.customerEmail,
    row.original.status,
    row.original.itemCount.toString(),
    formatCents(row.original.totalCents),
    formatDate(row.original.createdAt),
  ].some((item) => item.toLowerCase().includes(search));
};

function getDateRange(createdAt: Date): string {
  const now = new Date();
  const orderDate = new Date(createdAt);
  const sevenDaysAgo = new Date(now);
  const thirtyDaysAgo = new Date(now);

  sevenDaysAgo.setDate(now.getDate() - 7);
  thirtyDaysAgo.setDate(now.getDate() - 30);

  if (orderDate >= sevenDaysAgo) return "last-7";
  if (orderDate >= thirtyDaysAgo) return "last-30";
  return "older";
}

export function OrdersTable({ data }: OrdersTableProps) {
  "use no memo";

  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columns = useMemo<ColumnDef<OrderRow>[]>(
    () => [
      {
        accessorKey: "id",
        header: "Order",
        meta: { label: "Order" },
        cell: ({ row }) => (
          <span className="font-medium">{truncateText(row.original.id, 12)}</span>
        ),
      },
      {
        accessorKey: "customerName",
        header: "Customer",
        meta: { label: "Customer" },
        cell: ({ row }) => (
          <div className="flex min-w-52 flex-col gap-1">
            <span className="font-medium">{row.original.customerName}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.customerEmail}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Date",
        meta: { label: "Date" },
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: "dateRange",
        accessorFn: (row) => getDateRange(row.createdAt),
        header: "Date range",
        meta: { label: "Date range" },
        enableHiding: false,
        cell: () => null,
      },
      {
        accessorKey: "status",
        header: "Status",
        meta: { label: "Status" },
        cell: ({ row }) => <OrderStatusBadge status={row.original.status} />,
      },
      {
        accessorKey: "itemCount",
        header: "Items",
        meta: { label: "Items" },
        cell: ({ row }) => row.original.itemCount.toLocaleString("en-US"),
      },
      {
        accessorKey: "totalCents",
        header: "Total",
        meta: { label: "Total" },
        cell: ({ row }) => (
          <span className="font-medium">{formatCents(row.original.totalCents)}</span>
        ),
      },
      {
        id: "actions",
        header: "",
        enableHiding: false,
        cell: ({ row }) => <OrderRowActions order={row.original} />,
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
    globalFilterFn: orderGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 20 },
      columnVisibility: { dateRange: false },
    },
  });

  return (
    <DataTable
      table={table}
      toolbarFilters={
        <>
          <select
            value={(table.getColumn("status")?.getFilterValue() as string) ?? ""}
            onChange={(event) => {
              table.setPageIndex(0);
              table
                .getColumn("status")
                ?.setFilterValue(event.target.value || undefined);
            }}
            className={nativeSelectClassName}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PROCESSING">Processing</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="RETURN_REQUESTED">Return requested</option>
            <option value="RETURN_APPROVED">Return approved</option>
            <option value="RETURN_REJECTED">Return rejected</option>
            <option value="REFUNDED">Refunded</option>
          </select>
          <select
            value={
              (table.getColumn("dateRange")?.getFilterValue() as string) ?? ""
            }
            onChange={(event) => {
              table.setPageIndex(0);
              table
                .getColumn("dateRange")
                ?.setFilterValue(event.target.value || undefined);
            }}
            className={nativeSelectClassName}
            aria-label="Filter by date range"
          >
            <option value="">All dates</option>
            <option value="last-7">Last 7 days</option>
            <option value="last-30">Last 30 days</option>
            <option value="older">Older than 30 days</option>
          </select>
        </>
      }
    />
  );
}
