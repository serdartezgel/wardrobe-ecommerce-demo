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

import type { StaffActionMode } from "@/components/dashboard/management/staff-action-dialog";
import { StaffRoleBadge } from "@/components/dashboard/management/staff-role-badge";
import { StaffRowActions } from "@/components/dashboard/management/staff-row-actions";
import { StaffStatusBadge } from "@/components/dashboard/management/staff-status-badge";
import { DataTable } from "@/components/shared/data-table/data-table";
import type { StaffRow } from "@/lib/db/queries/management.queries";
import { formatDate } from "@/lib/utils/format";

interface StaffTableProps {
  data: StaffRow[];
  currentUserId: string;
  onEditRole: (staff: StaffRow) => void;
  onAction: (staff: StaffRow, mode: StaffActionMode) => void;
}

const nativeSelectClassName =
  "h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

const staffGlobalFilter: FilterFn<StaffRow> = (row, _columnId, value) => {
  const search = String(value ?? "")
    .trim()
    .toLowerCase();

  if (!search) return true;

  return [
    row.original.name,
    row.original.email,
    row.original.role,
    row.original.isSuspended ? "deactivated" : "active",
    row.original.hasPassword ? "password set" : "invited",
    formatDate(row.original.createdAt),
  ].some((item) => item.toLowerCase().includes(search));
};

export function StaffTable({
  data,
  currentUserId,
  onEditRole,
  onAction,
}: StaffTableProps) {
  "use no memo";

  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columns = useMemo<ColumnDef<StaffRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Staff",
        meta: { label: "Staff" },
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
        accessorKey: "role",
        header: "Role",
        meta: { label: "Role" },
        cell: ({ row }) => <StaffRoleBadge role={row.original.role} />,
      },
      {
        id: "status",
        accessorFn: (row) => (row.isSuspended ? "deactivated" : "active"),
        header: "Status",
        meta: { label: "Status" },
        cell: ({ row }) => (
          <StaffStatusBadge isSuspended={row.original.isSuspended} />
        ),
      },
      {
        id: "password",
        accessorFn: (row) => (row.hasPassword ? "set" : "pending"),
        header: "Password",
        meta: { label: "Password" },
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {row.original.hasPassword ? "Set" : "Invite sent"}
          </span>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Added",
        meta: { label: "Added" },
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        accessorKey: "updatedAt",
        header: "Updated",
        meta: { label: "Updated" },
        cell: ({ row }) => formatDate(row.original.updatedAt),
      },
      {
        id: "actions",
        header: "",
        enableHiding: false,
        cell: ({ row }) => (
          <StaffRowActions
            staff={row.original}
            currentUserId={currentUserId}
            onEditRole={onEditRole}
            onAction={onAction}
          />
        ),
      },
    ],
    [currentUserId, onAction, onEditRole]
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
    globalFilterFn: staffGlobalFilter,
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
            value={(table.getColumn("role")?.getFilterValue() as string) ?? ""}
            onChange={(event) => {
              table.setPageIndex(0);
              table
                .getColumn("role")
                ?.setFilterValue(event.target.value || undefined);
            }}
            className={nativeSelectClassName}
            aria-label="Filter by role"
          >
            <option value="">All roles</option>
            <option value="admin">Admin</option>
            <option value="staff">Staff</option>
          </select>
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
            <option value="deactivated">Deactivated</option>
          </select>
        </>
      }
    />
  );
}
