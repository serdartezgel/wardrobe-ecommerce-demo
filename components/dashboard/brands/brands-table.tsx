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

import type { BrandRow } from "@/lib/db/queries/brand.queries";
import { formatDate } from "@/lib/utils/format";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table/data-table";
import { BrandRowActions } from "@/components/dashboard/brands/brand-row-actions";

interface BrandsTableProps {
  data: BrandRow[];
  role: "admin" | "staff";
  onEdit: (brand: BrandRow) => void;
  onDelete: (brand: BrandRow) => void;
}

const brandGlobalFilter: FilterFn<BrandRow> = (row, _columnId, value) => {
  const search = String(value ?? "")
    .trim()
    .toLowerCase();

  if (!search) return true;

  return [
    row.original.name,
    row.original.slug,
    row.original.productCount.toString(),
    formatDate(row.original.createdAt),
  ].some((item) => item.toLowerCase().includes(search));
};

export function BrandsTable({
  data,
  role,
  onEdit,
  onDelete,
}: BrandsTableProps) {
  "use no memo";

  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columns = useMemo<ColumnDef<BrandRow>[]>(
    () => [
      {
        id: "logo",
        header: "Logo",
        meta: { label: "Logo" },
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex size-12 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted">
            {row.original.logoUrl ? (
              <Image
                src={row.original.logoUrl}
                alt={`${row.original.name} logo`}
                width={48}
                height={48}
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
          <span className="font-medium">{row.original.name}</span>
        ),
      },
      {
        accessorKey: "slug",
        header: "Slug",
        meta: { label: "Slug" },
        cell: ({ row }) => (
          <span className="text-muted-foreground">{row.original.slug}</span>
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
          <BrandRowActions
            brand={row.original}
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
    globalFilterFn: brandGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 20 } },
  });

  return <DataTable table={table} />;
}
