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

import type { ReviewActionMode } from "@/components/dashboard/reviews/review-detail-dialog";
import { ReviewRowActions } from "@/components/dashboard/reviews/review-row-actions";
import { ReviewStatusBadge } from "@/components/dashboard/reviews/review-status-badge";
import { DataTable } from "@/components/shared/data-table/data-table";
import type { ReviewRow } from "@/lib/db/queries/review.queries";
import { formatDate, truncateText } from "@/lib/utils/format";
import { REVIEW_STATUS_LABELS } from "@/lib/utils/review-status";

interface ReviewsTableProps {
  data: ReviewRow[];
  onOpen: (review: ReviewRow, mode?: ReviewActionMode) => void;
}

const nativeSelectClassName =
  "h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

const reviewGlobalFilter: FilterFn<ReviewRow> = (row, _columnId, value) => {
  const search = String(value ?? "")
    .trim()
    .toLowerCase();

  if (!search) return true;

  return [
    row.original.productName,
    row.original.customerName,
    row.original.customerEmail,
    row.original.rating.toString(),
    row.original.body,
    REVIEW_STATUS_LABELS[row.original.status],
    formatDate(row.original.createdAt),
  ].some((item) => item.toLowerCase().includes(search));
};

export function ReviewsTable({ data, onOpen }: ReviewsTableProps) {
  "use no memo";

  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columns = useMemo<ColumnDef<ReviewRow>[]>(
    () => [
      {
        accessorKey: "productName",
        header: "Product",
        meta: { label: "Product" },
        cell: ({ row }) => (
          <span className="font-medium">{row.original.productName}</span>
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
        accessorKey: "rating",
        header: "Rating",
        meta: { label: "Rating" },
        cell: ({ row }) => (
          <span className="font-medium">{row.original.rating} / 5</span>
        ),
      },
      {
        accessorKey: "body",
        header: "Excerpt",
        meta: { label: "Excerpt" },
        cell: ({ row }) => (
          <button
            type="button"
            className="max-w-96 cursor-pointer text-left text-sm text-foreground hover:text-primary"
            onClick={() => onOpen(row.original)}
          >
            {truncateText(row.original.body, 80)}
          </button>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        meta: { label: "Status" },
        cell: ({ row }) => <ReviewStatusBadge status={row.original.status} />,
      },
      {
        accessorKey: "createdAt",
        header: "Submitted",
        meta: { label: "Submitted" },
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: "actions",
        header: "",
        enableHiding: false,
        cell: ({ row }) => (
          <ReviewRowActions review={row.original} onOpen={onOpen} />
        ),
      },
    ],
    [onOpen]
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
    globalFilterFn: reviewGlobalFilter,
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
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <select
            value={(table.getColumn("rating")?.getFilterValue() as string) ?? ""}
            onChange={(event) => {
              table.setPageIndex(0);
              table
                .getColumn("rating")
                ?.setFilterValue(event.target.value || undefined);
            }}
            className={nativeSelectClassName}
            aria-label="Filter by star rating"
          >
            <option value="">All ratings</option>
            <option value="5">5 stars</option>
            <option value="4">4 stars</option>
            <option value="3">3 stars</option>
            <option value="2">2 stars</option>
            <option value="1">1 star</option>
          </select>
        </>
      }
    />
  );
}
