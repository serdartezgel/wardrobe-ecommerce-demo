"use client";

import { useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import {
  RotateCcwIcon,
  UserRoundXIcon,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import {
  deactivateStaff,
  reactivateStaff,
} from "@/lib/db/actions/management.action";
import type { StaffRow } from "@/lib/db/queries/management.queries";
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

export type StaffActionMode = "deactivate" | "reactivate";

interface StaffActionDialogProps {
  target: StaffRow | null;
  mode: StaffActionMode | null;
  onOpenChange: (open: boolean) => void;
}

const actionCopy: Record<
  StaffActionMode,
  {
    title: string;
    description: string;
    buttonLabel: string;
    success: string;
    icon: LucideIcon;
    variant: "default" | "destructive";
  }
> = {
  deactivate: {
    title: "Deactivate Staff",
    description:
      "Deactivate this staff account? The user will remain in records but lose dashboard access.",
    buttonLabel: "Deactivate",
    success: "Staff account deactivated.",
    icon: UserRoundXIcon,
    variant: "destructive",
  },
  reactivate: {
    title: "Reactivate Staff",
    description: "Reactivate this staff account and restore dashboard access.",
    buttonLabel: "Reactivate",
    success: "Staff account reactivated.",
    icon: RotateCcwIcon,
    variant: "default",
  },
};

export function StaffActionDialog({
  target,
  mode,
  onOpenChange,
}: StaffActionDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const copy = mode ? actionCopy[mode] : null;
  const Icon = copy?.icon;

  function handleAction() {
    if (!target || !mode) return;

    startTransition(async () => {
      const result =
        mode === "deactivate"
          ? await deactivateStaff({ id: target.id })
          : await reactivateStaff({ id: target.id });

      if (result.success) {
        toast.success(copy?.success);
        onOpenChange(false);
        router.refresh();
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
