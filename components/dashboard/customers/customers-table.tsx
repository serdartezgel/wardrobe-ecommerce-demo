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

import type {
  CustomerActionMode,
} from "@/components/dashboard/customers/customer-action-dialog";
import { CustomerRowActions } from "@/components/dashboard/customers/customer-row-actions";
import { CustomerStatusBadge } from "@/components/dashboard/customers/customer-status-badge";
import { DataTable } from "@/components/shared/data-table/data-table";
import type { CustomerRow } from "@/lib/db/queries/customer.queries";
import { formatCents, formatDate } from "@/lib/utils/format";

interface CustomersTableProps {
  data: CustomerRow[];
  role: "admin" | "staff";
  onAction: (customer: CustomerRow, mode: CustomerActionMode) => void;
}

const nativeSelectClassName =
  "h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

const customerGlobalFilter: FilterFn<CustomerRow> = (row, _columnId, value) => {
  const search = String(value ?? "")
    .trim()
    .toLowerCase();

  if (!search) return true;

  return [
    row.original.name,
    row.original.email,
    row.original.isSuspended ? "suspended" : "active",
    row.original.orderCount.toString(),
    formatCents(row.original.totalSpentCents),
    formatDate(row.original.createdAt),
  ].some((item) => item.toLowerCase().includes(search));
};

export function CustomersTable({
  data,
  role,
  onAction,
}: CustomersTableProps) {
  "use no memo";

  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columns = useMemo<ColumnDef<CustomerRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Customer",
        meta: { label: "Customer" },
        cell: ({ row }) => (
          <div className="flex min-w-52 flex-col gap-1">
            <span className="font-medium">{row.original.name}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.email}
            </span>
          </div>
        ),
      },
      {
        id: "role",
        accessorFn: () => "customer",
        header: "Role",
        meta: { label: "Role" },
        cell: () => (
          <span className="inline-flex rounded-full bg-role-customer-subtle px-2.5 py-0.5 text-xs font-medium text-role-customer">
            Customer
          </span>
        ),
      },
      {
        id: "status",
        accessorFn: (row) => (row.isSuspended ? "suspended" : "active"),
        header: "Status",
        meta: { label: "Status" },
        cell: ({ row }) => (
          <CustomerStatusBadge isSuspended={row.original.isSuspended} />
        ),
      },
      {
        accessorKey: "orderCount",
        header: "Orders",
        meta: { label: "Orders" },
        cell: ({ row }) => row.original.orderCount.toLocaleString("en-US"),
      },
      {
        accessorKey: "totalSpentCents",
        header: "Total spent",
        meta: { label: "Total spent" },
        cell: ({ row }) => (
          <span className="font-medium">
            {formatCents(row.original.totalSpentCents)}
          </span>
        ),
      },
      {
        accessorKey: "addressCount",
        header: "Addresses",
        meta: { label: "Addresses" },
        cell: ({ row }) => row.original.addressCount.toLocaleString("en-US"),
      },
      {
        accessorKey: "createdAt",
        header: "Joined",
        meta: { label: "Joined" },
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: "actions",
        header: "",
        enableHiding: false,
        cell: ({ row }) => (
          <CustomerRowActions
            customer={row.original}
            role={role}
            onAction={onAction}
          />
        ),
      },
    ],
    [onAction, role]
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
    globalFilterFn: customerGlobalFilter,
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
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      }
    />
  );
}
