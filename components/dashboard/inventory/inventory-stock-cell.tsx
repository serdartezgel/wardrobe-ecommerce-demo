"use client";

import { useState, useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { CheckIcon, PencilIcon, XIcon } from "lucide-react";
import { toast } from "sonner";

import { adjustStock } from "@/lib/db/actions/inventory.action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface InventoryStockCellProps {
  variantId: string;
  sku: string;
  stock: number;
}

export function InventoryStockCell({
  variantId,
  sku,
  stock,
}: InventoryStockCellProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftStock, setDraftStock] = useState(stock.toString());
  const [currentStock, setCurrentStock] = useState(stock);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleCancel(): void {
    setDraftStock(currentStock.toString());
    setIsEditing(false);
  }

  function handleSave(): void {
    const nextStock = Number(draftStock);

    if (!Number.isInteger(nextStock) || nextStock < 0) {
      toast.error("Stock must be a non-negative whole number.");
      setDraftStock(currentStock.toString());
      return;
    }

    if (nextStock === currentStock) {
      setIsEditing(false);
      return;
    }

    startTransition(async () => {
      const result = await adjustStock({ variantId, stock: nextStock });

      if (result.success) {
        setCurrentStock(nextStock);
        setDraftStock(nextStock.toString());
        setIsEditing(false);
        router.refresh();
        toast.success(`Stock updated for ${sku}.`);
      } else {
        toast.error(result.error.message);
        setDraftStock(currentStock.toString());
      }
    });
  }

  if (!isEditing) {
    return (
      <Button
        type="button"
        variant="ghost"
        className="h-auto cursor-pointer gap-2 px-2 py-1 font-medium"
        onClick={() => setIsEditing(true)}
        aria-label={`Edit stock for ${sku}`}
      >
        {currentStock.toLocaleString("en-US")}
        <PencilIcon data-icon="inline-end" />
      </Button>
    );
  }

  return (
    <div className="flex min-w-36 items-center gap-2">
      <Input
        type="number"
        min={0}
        inputMode="numeric"
        value={draftStock}
        disabled={isPending}
        aria-label={`Stock count for ${sku}`}
        onChange={(event) => setDraftStock(event.target.value)}
        onBlur={() => {
          if (!isPending) handleSave();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            handleSave();
          }
          if (event.key === "Escape") {
            event.preventDefault();
            handleCancel();
          }
        }}
        className="w-24"
        autoFocus
      />
      <Button
        type="button"
        size="icon"
        variant="ghost"
        disabled={isPending}
        className="cursor-pointer"
        onMouseDown={(event) => event.preventDefault()}
        onClick={handleSave}
        aria-label={`Save stock for ${sku}`}
      >
        <CheckIcon />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        disabled={isPending}
        className="cursor-pointer"
        onMouseDown={(event) => event.preventDefault()}
        onClick={handleCancel}
        aria-label={`Cancel stock edit for ${sku}`}
      >
        <XIcon />
      </Button>
    </div>
  );
}
