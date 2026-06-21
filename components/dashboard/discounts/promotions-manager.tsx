"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import type {
  DiscountFormOptions,
  PromotionRow,
} from "@/lib/db/queries/discount.queries";
import { Button } from "@/components/ui/button";
import { DeletePromotionDialog } from "@/components/dashboard/discounts/delete-promotion-dialog";
import {
  PromotionDialogMode,
  PromotionFormDialog,
} from "@/components/dashboard/discounts/promotion-form-dialog";
import { PromotionsTable } from "@/components/dashboard/discounts/promotions-table";

interface PromotionsManagerProps {
  promotions: PromotionRow[];
  options: DiscountFormOptions;
}

export function PromotionsManager({
  promotions,
  options,
}: PromotionsManagerProps) {
  const [dialogMode, setDialogMode] = useState<PromotionDialogMode>(null);
  const [deleteTarget, setDeleteTarget] = useState<PromotionRow | null>(null);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-muted-foreground">
          Configure automatic offers for products, carts, and shipping.
        </p>
        <Button
          type="button"
          className="w-full cursor-pointer sm:w-auto"
          onClick={() => setDialogMode({ type: "create" })}
        >
          <PlusIcon data-icon="inline-start" />
          Add Promotion
        </Button>
      </div>

      <PromotionsTable
        data={promotions}
        onEdit={(promotion) => setDialogMode({ type: "edit", promotion })}
        onDelete={setDeleteTarget}
      />

      <PromotionFormDialog
        mode={dialogMode}
        options={options}
        onOpenChange={(open) => {
          if (!open) setDialogMode(null);
        }}
      />
      <DeletePromotionDialog
        target={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      />
    </section>
  );
}
