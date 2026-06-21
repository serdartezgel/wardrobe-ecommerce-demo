"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import type {
  CouponRow,
  DiscountOption,
} from "@/lib/db/queries/discount.queries";
import { Button } from "@/components/ui/button";
import {
  CouponDialogMode,
  CouponFormDialog,
} from "@/components/dashboard/discounts/coupon-form-dialog";
import { CouponsTable } from "@/components/dashboard/discounts/coupons-table";
import { DeleteCouponDialog } from "@/components/dashboard/discounts/delete-coupon-dialog";

interface CouponsManagerProps {
  coupons: CouponRow[];
  collections: DiscountOption[];
}

export function CouponsManager({ coupons, collections }: CouponsManagerProps) {
  const [dialogMode, setDialogMode] = useState<CouponDialogMode>(null);
  const [deleteTarget, setDeleteTarget] = useState<CouponRow | null>(null);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-muted-foreground">
          Create code-based offers and optionally limit them to curated
          collections.
        </p>
        <Button
          type="button"
          className="w-full cursor-pointer sm:w-auto"
          onClick={() => setDialogMode({ type: "create" })}
        >
          <PlusIcon data-icon="inline-start" />
          Add Coupon
        </Button>
      </div>

      <CouponsTable
        data={coupons}
        onEdit={(coupon) => setDialogMode({ type: "edit", coupon })}
        onDelete={setDeleteTarget}
      />

      <CouponFormDialog
        mode={dialogMode}
        collections={collections}
        onOpenChange={(open) => {
          if (!open) setDialogMode(null);
        }}
      />
      <DeleteCouponDialog
        target={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      />
    </section>
  );
}
