"use client";

import { useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import {
  RotateCcwIcon,
  ShieldOffIcon,
  Trash2Icon,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import {
  deleteCustomer,
  reactivateCustomer,
  suspendCustomer,
} from "@/lib/db/actions/customer.action";
import type { CustomerRow } from "@/lib/db/queries/customer.queries";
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

export type CustomerActionMode = "suspend" | "reactivate" | "delete";

interface CustomerActionDialogProps {
  target: CustomerRow | null;
  mode: CustomerActionMode | null;
  onOpenChange: (open: boolean) => void;
  redirectOnDelete?: boolean;
}

const actionCopy: Record<
  CustomerActionMode,
  {
    title: string;
    description: string;
    buttonLabel: string;
    success: string;
    icon: LucideIcon;
    variant: "default" | "destructive";
  }
> = {
  suspend: {
    title: "Suspend Customer",
    description:
      "Suspend this customer account? The customer will stay in records, but the account will be marked as suspended.",
    buttonLabel: "Suspend",
    success: "Customer suspended.",
    icon: ShieldOffIcon,
    variant: "destructive",
  },
  reactivate: {
    title: "Reactivate Customer",
    description:
      "Reactivate this customer account? The customer will be marked active again.",
    buttonLabel: "Reactivate",
    success: "Customer reactivated.",
    icon: RotateCcwIcon,
    variant: "default",
  },
  delete: {
    title: "Delete Customer",
    description:
      "Delete this customer account? Customers with order history cannot be deleted, so those records remain intact.",
    buttonLabel: "Delete",
    success: "Customer deleted.",
    icon: Trash2Icon,
    variant: "destructive",
  },
};

export function CustomerActionDialog({
  target,
  mode,
  onOpenChange,
  redirectOnDelete = false,
}: CustomerActionDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const copy = mode ? actionCopy[mode] : null;
  const Icon = copy?.icon;

  function handleAction() {
    if (!target || !mode) return;

    startTransition(async () => {
      const result =
        mode === "suspend"
          ? await suspendCustomer({ id: target.id })
          : mode === "reactivate"
            ? await reactivateCustomer({ id: target.id })
            : await deleteCustomer({ id: target.id });

      if (result.success) {
        toast.success(copy?.success);
        onOpenChange(false);

        if (mode === "delete" && redirectOnDelete) {
          router.push("/dashboard/customers");
        } else {
          router.refresh();
        }
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Dialog open={target !== null && mode !== null} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{copy?.title}</DialogTitle>
          <DialogDescription>
            {copy?.description}{" "}
            <span className="font-medium text-foreground">{target?.email}</span>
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
            variant={copy?.variant}
            className="cursor-pointer"
            disabled={isPending}
            onClick={handleAction}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : Icon ? (
              <Icon data-icon="inline-start" />
            ) : null}
            {copy?.buttonLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
