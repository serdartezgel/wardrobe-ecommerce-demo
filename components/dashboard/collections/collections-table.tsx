"use client";
"use no memo";

import Image from "next/image";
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
import { ImageIcon } from "lucide-react";

import type { CollectionRow } from "@/lib/db/queries/collection.queries";
import { formatDate } from "@/lib/utils/format";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table/data-table";
import { CollectionRowActions } from "@/components/dashboard/collections/collection-row-actions";
import { CollectionStatusBadge } from "@/components/dashboard/collections/collection-status-badge";

interface CollectionsTableProps {
  data: CollectionRow[];
  role: "admin" | "staff";
  onEdit: (collection: CollectionRow) => void;
  onDelete: (collection: CollectionRow) => void;
}

const nativeSelectClassName =
  "h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

const collectionGlobalFilter: FilterFn<CollectionRow> = (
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
    row.original.slug,
    row.original.description ?? "",
    row.original.isActive ? "active" : "inactive",
    row.original.productCount.toString(),
    formatDate(row.original.createdAt),
  ].some((item) => item.toLowerCase().includes(search));
};

export function CollectionsTable({
  data,
  role,
  onEdit,
  onDelete,
}: CollectionsTableProps) {
  "use no memo";

  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columns = useMemo<ColumnDef<CollectionRow>[]>(
    () => [
      {
        id: "cover",
        header: "Cover",
        meta: { label: "Cover" },
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex size-14 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted">
            {row.original.coverImageUrl ? (
              <Image
                src={row.original.coverImageUrl}
                alt={`${row.original.name} cover`}
                width={56}
                height={56}
                unoptimized
                className="size-full object-cover"
              />
            ) : (
              <ImageIcon className="text-muted-foreground" aria-hidden="true" />
            )}
          </div>
        ),
      },
      {
        accessorKey: "name",
        header: "Name",
        meta: { label: "Name" },
        cell: ({ row }) => (
          <div className="flex min-w-56 flex-col gap-1">
            <span className="font-medium">{row.original.name}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.slug}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "description",
        header: "Description",
        meta: { label: "Description" },
        cell: ({ row }) => (
          <span className="line-clamp-2 min-w-64 text-muted-foreground">
            {row.original.description || "No description"}
          </span>
        ),
      },
      {
        accessorKey: "productCount",
        header: "Products",
        meta: { label: "Products" },
        cell: ({ row }) => (
          <Badge variant="secondary">
            {row.original.productCount.toLocaleString("en-US")}
          </Badge>
        ),
      },
      {
        id: "activeStatus",
        accessorFn: (row) => (row.isActive ? "active" : "inactive"),
        header: "Status",
        meta: { label: "Status" },
        cell: ({ row }) => (
          <CollectionStatusBadge isActive={row.original.isActive} />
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
          <CollectionRowActions
            collection={row.original}
            role={role}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ),
      },
    ],
    [onDelete, onEdit, role]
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
    globalFilterFn: collectionGlobalFilter,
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
          aria-label="Filter by collection status"
          className={nativeSelectClassName}
          value={(table.getColumn("activeStatus")?.getFilterValue() as string) ?? ""}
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
      }
    />
  );
}
