"use client";

import { useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import { deleteCategory } from "@/lib/db/actions/category.action";
import type { CategoryTreeItem } from "@/lib/db/queries/category.queries";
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

interface DeleteCategoryDialogProps {
  target: CategoryTreeItem | null;
  onOpenChange: (open: boolean) => void;
}

export function DeleteCategoryDialog({
  target,
  onOpenChange,
}: DeleteCategoryDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!target) return;

    startTransition(async () => {
      const result = await deleteCategory({ id: target.id });

      if (result.success) {
        toast.success("Category deleted.");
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
          <DialogTitle>Delete Category</DialogTitle>
          <DialogDescription>
            Delete {target?.name}? Categories with child categories or assigned
            products cannot be deleted.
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
