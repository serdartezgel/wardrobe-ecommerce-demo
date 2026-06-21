"use client";

import { useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import { deletePromotion } from "@/lib/db/actions/discount.action";
import type { PromotionRow } from "@/lib/db/queries/discount.queries";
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

interface DeletePromotionDialogProps {
  target: PromotionRow | null;
  onOpenChange: (open: boolean) => void;
}

export function DeletePromotionDialog({
  target,
  onOpenChange,
}: DeletePromotionDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!target) return;

    startTransition(async () => {
      const result = await deletePromotion({ id: target.id });

      if (result.success) {
        toast.success("Promotion deleted.");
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
          <DialogTitle>Delete Promotion</DialogTitle>
          <DialogDescription>
            Delete {target?.name}? This removes the promotion and all scope
            links.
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
