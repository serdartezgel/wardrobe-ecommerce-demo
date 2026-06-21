"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import type { BrandRow } from "@/lib/db/queries/brand.queries";
import { Button } from "@/components/ui/button";
import {
  BrandDialogMode,
  BrandFormDialog,
} from "@/components/dashboard/brands/brand-form-dialog";
import { BrandsTable } from "@/components/dashboard/brands/brands-table";
import { DeleteBrandDialog } from "@/components/dashboard/brands/delete-brand-dialog";

interface BrandsManagerProps {
  brands: BrandRow[];
  role: "admin" | "staff";
}

export function BrandsManager({ brands, role }: BrandsManagerProps) {
  const [dialogMode, setDialogMode] = useState<BrandDialogMode>(null);
  const [deleteTarget, setDeleteTarget] = useState<BrandRow | null>(null);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-muted-foreground">
          Create and maintain the brands customers use to browse the catalog.
        </p>
        <Button
          type="button"
          className="w-full cursor-pointer sm:w-auto"
          onClick={() => setDialogMode({ type: "create" })}
        >
          <PlusIcon data-icon="inline-start" />
          Add Brand
        </Button>
      </div>

      <BrandsTable
        data={brands}
        role={role}
        onEdit={(brand) => setDialogMode({ type: "edit", brand })}
        onDelete={setDeleteTarget}
      />

      <BrandFormDialog
        mode={dialogMode}
        onOpenChange={(open) => {
          if (!open) setDialogMode(null);
        }}
      />
      <DeleteBrandDialog
        target={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      />
    </section>
  );
}
