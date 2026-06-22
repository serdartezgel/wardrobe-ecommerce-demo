"use client";

import { DownloadIcon, FileSpreadsheetIcon, FileTextIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AnalyticsExportRow } from "@/lib/db/queries/analytics.queries";
import type {
  AnalyticsTabValue,
  TimeframeValue,
} from "@/lib/utils/analytics";

interface ExportDropdownProps {
  rows: AnalyticsExportRow[];
  tab: AnalyticsTabValue;
  timeframe: TimeframeValue;
  storeName: string;
}

function createFileName(
  storeName: string,
  tab: AnalyticsTabValue,
  timeframe: TimeframeValue,
  ext: string
) {
  return `${slugify(storeName)}-${tab}-analytics-${timeframe}.${ext}`;
}

function slugify(value: string): string {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "store";
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function escapeCsv(value: string | number): string {
  const text = String(value);
  if (!/[",\n]/.test(text)) return text;

  return `"${text.replaceAll('"', '""')}"`;
}

function exportCsv(rows: AnalyticsExportRow[], fileName: string) {
  const headers = Object.keys(rows[0] ?? { Empty: "" });
  const csv = [
    headers.map(escapeCsv).join(","),
    ...rows.map((row) =>
      headers.map((header) => escapeCsv(row[header] ?? "")).join(",")
    ),
  ].join("\n");

  downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), fileName);
}

async function exportXlsx(rows: AnalyticsExportRow[], fileName: string) {
  const xlsx = await import("xlsx");
  const worksheet = xlsx.utils.json_to_sheet(rows);
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, "Analytics");
  xlsx.writeFile(workbook, fileName);
}

export function ExportDropdown({
  rows,
  tab,
  timeframe,
  storeName,
}: ExportDropdownProps) {
  const hasRows = rows.length > 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm" disabled={!hasRows}>
          <DownloadIcon data-icon="inline-start" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={() =>
              exportCsv(rows, createFileName(storeName, tab, timeframe, "csv"))
            }
          >
            <FileTextIcon data-icon="inline-start" />
            Export CSV
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              void exportXlsx(
                rows,
                createFileName(storeName, tab, timeframe, "xlsx")
              )
            }
          >
            <FileSpreadsheetIcon data-icon="inline-start" />
            Export XLSX
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
