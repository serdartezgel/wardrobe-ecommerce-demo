"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import type {
  CollectionProductOption,
  CollectionRow,
} from "@/lib/db/queries/collection.queries";
import { Button } from "@/components/ui/button";
import {
  CollectionDialogMode,
  CollectionFormDialog,
} from "@/components/dashboard/collections/collection-form-dialog";
import { CollectionsTable } from "@/components/dashboard/collections/collections-table";
import { DeleteCollectionDialog } from "@/components/dashboard/collections/delete-collection-dialog";

interface CollectionsManagerProps {
  collections: CollectionRow[];
  products: CollectionProductOption[];
  role: "admin" | "staff";
}

export function CollectionsManager({
  collections,
  products,
  role,
}: CollectionsManagerProps) {
  const [dialogMode, setDialogMode] = useState<CollectionDialogMode>(null);
  const [deleteTarget, setDeleteTarget] = useState<CollectionRow | null>(null);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-muted-foreground">
          Curate product groups for campaign, seasonal, and editorial shopping
          moments.
        </p>
        <Button
          type="button"
          className="w-full cursor-pointer sm:w-auto"
          onClick={() => setDialogMode({ type: "create" })}
        >
          <PlusIcon data-icon="inline-start" />
          Add Collection
        </Button>
      </div>

      <CollectionsTable
        data={collections}
        role={role}
        onEdit={(collection) => setDialogMode({ type: "edit", collection })}
        onDelete={setDeleteTarget}
      />

      <CollectionFormDialog
        mode={dialogMode}
        products={products}
        onOpenChange={(open) => {
          if (!open) setDialogMode(null);
        }}
      />
      <DeleteCollectionDialog
        target={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      />
    </section>
  );
}
