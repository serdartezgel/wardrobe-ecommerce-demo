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

import type { ProductRow } from "@/lib/db/queries/product.queries";
import { formatCents, formatDate } from "@/lib/utils/format";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table/data-table";
import { ProductRowActions } from "@/components/dashboard/products/product-row-actions";
import { ProductStatusBadge } from "@/components/dashboard/products/product-status-badge";

interface ProductsTableProps {
  data: ProductRow[];
  role: "admin" | "staff";
  onDelete: (product: ProductRow) => void;
}

const nativeSelectClassName =
  "h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

const productGlobalFilter: FilterFn<ProductRow> = (row, _columnId, value) => {
  const search = String(value ?? "")
    .trim()
    .toLowerCase();

  if (!search) return true;

  const priceRange =
    row.original.minPriceCents === null
      ? "no price"
      : row.original.minPriceCents === row.original.maxPriceCents
        ? formatCents(row.original.minPriceCents)
        : `${formatCents(row.original.minPriceCents)} ${formatCents(
            row.original.maxPriceCents ?? row.original.minPriceCents
          )}`;

  return [
    row.original.name,
    row.original.slug,
    row.original.brandName,
    row.original.categoryName,
    row.original.categorySlug,
    row.original.variantCount.toString(),
    row.original.totalStock.toString(),
    priceRange,
    formatDate(row.original.createdAt),
  ].some((item) => item.toLowerCase().includes(search));
};

function getPriceRange(product: ProductRow): string {
  if (product.minPriceCents === null) return "No price";
  if (product.minPriceCents === product.maxPriceCents) {
    return formatCents(product.minPriceCents);
  }

  return `${formatCents(product.minPriceCents)} - ${formatCents(
    product.maxPriceCents ?? product.minPriceCents
  )}`;
}

function getUniqueOptions(
  data: ProductRow[],
  key: "brandName" | "categoryName"
): string[] {
  return Array.from(new Set(data.map((product) => product[key]))).sort();
}

export function ProductsTable({ data, role, onDelete }: ProductsTableProps) {
  "use no memo";

  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const brandOptions = useMemo(() => getUniqueOptions(data, "brandName"), [data]);
  const categoryOptions = useMemo(
    () => getUniqueOptions(data, "categoryName"),
    [data]
  );

  const columns = useMemo<ColumnDef<ProductRow>[]>(
    () => [
      {
        id: "image",
        header: "Image",
        meta: { label: "Image" },
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex size-14 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted">
            {row.original.primaryImageUrl ? (
              <Image
                src={row.original.primaryImageUrl}
                alt={`${row.original.name} thumbnail`}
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
        accessorKey: "brandName",
        header: "Brand",
        meta: { label: "Brand" },
      },
      {
        accessorKey: "categoryName",
        header: "Category",
        meta: { label: "Category" },
        cell: ({ row }) => (
          <div className="flex flex-col gap-1">
            <span>{row.original.categoryName}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.categorySlug}
            </span>
          </div>
        ),
      },
      {
        id: "activeStatus",
        accessorFn: (row) => (row.isActive ? "active" : "inactive"),
        header: "Active",
        meta: { label: "Active" },
        cell: ({ row }) => (
          <ProductStatusBadge
            status={row.original.isActive ? "active" : "inactive"}
          />
        ),
      },
      {
        id: "publishStatus",
        accessorFn: (row) => (row.isPublished ? "published" : "draft"),
        header: "Publish",
        meta: { label: "Publish" },
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-2">
            <ProductStatusBadge
              status={row.original.isPublished ? "published" : "draft"}
            />
            {row.original.isFeatured && (
              <ProductStatusBadge status="featured" />
            )}
          </div>
        ),
      },
      {
        accessorKey: "variantCount",
        header: "Variants",
        meta: { label: "Variants" },
        cell: ({ row }) => (
          <Badge variant="secondary">
            {row.original.variantCount.toLocaleString("en-US")}
          </Badge>
        ),
      },
      {
        accessorKey: "totalStock",
        header: "Stock",
        meta: { label: "Stock" },
        cell: ({ row }) => (
          <div className="flex flex-col gap-1">
            <span>{row.original.totalStock.toLocaleString("en-US")}</span>
            {row.original.stockAlertCount > 0 && (
              <span className="text-xs text-stock-low">
                {row.original.stockAlertCount.toLocaleString("en-US")} alerts
              </span>
            )}
          </div>
        ),
      },
      {
        id: "priceRange",
        header: "Price",
        meta: { label: "Price" },
        accessorFn: (row) => row.minPriceCents ?? 0,
        cell: ({ row }) => getPriceRange(row.original),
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
          <ProductRowActions
            product={row.original}
            role={role}
            onDelete={onDelete}
          />
        ),
      },
    ],
    [onDelete, role]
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
    globalFilterFn: productGlobalFilter,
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
          <select
            value={
              (table.getColumn("activeStatus")?.getFilterValue() as string) ??
              ""
            }
            onChange={(event) => {
              table.setPageIndex(0);
              table
                .getColumn("activeStatus")
                ?.setFilterValue(event.target.value || undefined);
            }}
            className={nativeSelectClassName}
            aria-label="Filter by active status"
          >
            <option value="">All active states</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select
            value={
              (table.getColumn("publishStatus")?.getFilterValue() as string) ??
              ""
            }
            onChange={(event) => {
              table.setPageIndex(0);
              table
                .getColumn("publishStatus")
                ?.setFilterValue(event.target.value || undefined);
            }}
            className={nativeSelectClassName}
            aria-label="Filter by publish status"
          >
            <option value="">All publish states</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </>
      }
    />
  );
}
