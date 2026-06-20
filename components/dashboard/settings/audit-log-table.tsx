"use client";
"use no memo";

import { useMemo, useState } from "react";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnFiltersState,
  type ColumnDef,
  type FilterFn,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { EyeIcon, FilterIcon, XIcon } from "lucide-react";

import type { AuditLogRow } from "@/lib/db/queries/settings.queries";
import { formatDate } from "@/lib/utils/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTable } from "@/components/shared/data-table/data-table";

interface AuditLogTableProps {
  data: AuditLogRow[];
}

const roleOptions = [
  { value: "all", label: "All Roles" },
  { value: "admin", label: "Admin" },
  { value: "staff", label: "Staff" },
  { value: "customer", label: "Customer" },
];

const auditGlobalFilter: FilterFn<AuditLogRow> = (row, _columnId, value) => {
  const search = String(value ?? "")
    .trim()
    .toLowerCase();

  if (!search) return true;

  return [
    row.original.actorName,
    row.original.actorId,
    row.original.actorRole,
    row.original.action,
    row.original.entityType,
    row.original.entityId,
    formatDate(row.original.createdAt),
  ].some((item) => item.toLowerCase().includes(search));
};

function formatJson(value: string | null): string {
  if (!value) return "No data recorded.";

  try {
    return JSON.stringify(JSON.parse(value), null, 2);
  } catch {
    return value;
  }
}

export function AuditLogTable({ data }: AuditLogTableProps) {
  "use no memo";

  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const roleFilter =
    (columnFilters.find((filter) => filter.id === "actorRole")
      ?.value as string | undefined) ?? "all";
  const roleLabel =
    roleOptions.find((option) => option.value === roleFilter)?.label ??
    "All Roles";

  const columns = useMemo<ColumnDef<AuditLogRow>[]>(
    () => [
      {
        accessorKey: "actorName",
        header: "Actor",
        meta: { label: "Actor" },
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-medium">{row.original.actorName}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.actorId}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "actorRole",
        header: "Role",
        meta: { label: "Role" },
        filterFn: (row, columnId, value) => {
          if (!value || value === "all") return true;
          return row.getValue(columnId) === value;
        },
        cell: ({ row }) => (
          <Badge variant="secondary">{row.original.actorRole}</Badge>
        ),
      },
      {
        accessorKey: "action",
        header: "Action",
        meta: { label: "Action" },
        cell: ({ row }) => (
          <span className="font-medium">{row.original.action}</span>
        ),
      },
      {
        accessorKey: "entityType",
        header: "Entity",
        meta: { label: "Entity" },
      },
      {
        accessorKey: "entityId",
        header: "Entity ID",
        meta: { label: "Entity ID" },
      },
      {
        accessorKey: "createdAt",
        header: "Timestamp",
        meta: { label: "Timestamp" },
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: "details",
        header: "",
        enableHiding: false,
        cell: ({ row }) => (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <EyeIcon data-icon="inline-start" />
                Details
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-3xl">
              <DialogHeader>
                <DialogTitle>{row.original.action}</DialogTitle>
                <DialogDescription>
                  {row.original.entityType} / {row.original.entityId}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-medium">Before</h3>
                  <pre className="max-h-80 overflow-auto rounded-3xl bg-muted p-4 text-xs text-muted-foreground">
                    {formatJson(row.original.beforeJson)}
                  </pre>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-medium">After</h3>
                  <pre className="max-h-80 overflow-auto rounded-3xl bg-muted p-4 text-xs text-muted-foreground">
                    {formatJson(row.original.afterJson)}
                  </pre>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ),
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
    globalFilterFn: auditGlobalFilter,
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
        <div className="flex flex-wrap items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-36 cursor-pointer">
                <FilterIcon data-icon="inline-start" />
                {roleLabel}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Filter role</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={roleFilter}
                onValueChange={(value) => {
                  table.setPageIndex(0);
                  table
                    .getColumn("actorRole")
                    ?.setFilterValue(value === "all" ? undefined : value);
                }}
              >
                {roleOptions.map((option) => (
                  <DropdownMenuRadioItem
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          {(globalFilter || roleFilter !== "all") && (
            <Button
              type="button"
              variant="ghost"
              className="cursor-pointer"
              onClick={() => {
                table.setPageIndex(0);
                table.setGlobalFilter("");
                table.resetColumnFilters();
              }}
            >
              <XIcon data-icon="inline-start" />
              Reset
            </Button>
          )}
        </div>
      }
    />
  );
}
