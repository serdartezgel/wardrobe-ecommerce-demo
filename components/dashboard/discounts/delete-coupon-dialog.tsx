"use client";

import { useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import { deleteCoupon } from "@/lib/db/actions/discount.action";
import type { CouponRow } from "@/lib/db/queries/discount.queries";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";

interface DeleteCouponDialogProps {
  target: CouponRow | null;
  onOpenChange: (open: boolean) => void;
}

export function DeleteCouponDialog({
  target,
  onOpenChange,
}: DeleteCouponDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!target) return;

    startTransition(async () => {
      const result = await deleteCoupon({ id: target.id });

      if (result.success) {
        toast.success("Coupon deleted.");
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Dialog open={target !== null} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Coupon</DialogTitle>
          <DialogDescription>
            Delete {target?.code}? This removes the coupon and its collection
            scope links.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="cursor-pointer"
            disabled={isPending}
            onClick={handleDelete}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2Icon data-icon="inline-start" />
            )}
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
