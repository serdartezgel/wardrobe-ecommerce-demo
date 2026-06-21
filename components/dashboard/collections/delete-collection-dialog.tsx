"use client";

import { useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import { deleteCollection } from "@/lib/db/actions/collection.action";
import type { CollectionRow } from "@/lib/db/queries/collection.queries";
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

interface DeleteCollectionDialogProps {
  target: CollectionRow | null;
  onOpenChange: (open: boolean) => void;
}

export function DeleteCollectionDialog({
  target,
  onOpenChange,
}: DeleteCollectionDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!target) return;

    startTransition(async () => {
      const result = await deleteCollection({ id: target.id });

      if (result.success) {
        toast.success("Collection deleted.");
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
          <DialogTitle>Delete Collection</DialogTitle>
          <DialogDescription>
            Delete {target?.name}? Product assignments will be removed with the
            collection.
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
