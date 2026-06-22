"use client";

import { useState, useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { CheckIcon, Trash2Icon, XIcon } from "lucide-react";
import { toast } from "sonner";

import {
  approveReview,
  deleteReview,
  rejectReview,
} from "@/lib/db/actions/review.action";
import type { ReviewRow } from "@/lib/db/queries/review.queries";
import { formatDate } from "@/lib/utils/format";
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
import { ReviewStatusBadge } from "@/components/dashboard/reviews/review-status-badge";

export type ReviewActionMode = "approve" | "reject" | "delete";

interface ReviewDetailDialogProps {
  review: ReviewRow | null;
  mode: ReviewActionMode | null;
  onOpenChange: (open: boolean) => void;
}

const actionCopy: Record<
  ReviewActionMode,
  {
    label: string;
    success: string;
  }
> = {
  approve: {
    label: "Approve",
    success: "Review approved.",
  },
  reject: {
    label: "Reject",
    success: "Review rejected.",
  },
  delete: {
    label: "Delete",
    success: "Review deleted.",
  },
};

export function ReviewDetailDialog({
  review,
  mode,
  onOpenChange,
}: ReviewDetailDialogProps) {
  const router = useRouter();
  const [pendingMode, setPendingMode] = useState<ReviewActionMode | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleAction(actionMode: ReviewActionMode) {
    if (!review) return;

    startTransition(async () => {
      setPendingMode(actionMode);
      const result =
        actionMode === "approve"
          ? await approveReview({ id: review.id })
          : actionMode === "reject"
            ? await rejectReview({ id: review.id })
            : await deleteReview({ id: review.id });

      if (result.success) {
        toast.success(actionCopy[actionMode].success);
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error(result.error.message);
      }
      setPendingMode(null);
    });
  }

  const activeMode = pendingMode ?? mode;

  return (
    <Dialog open={review !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Review Details</DialogTitle>
          <DialogDescription>
            Full customer review with moderation actions.
          </DialogDescription>
        </DialogHeader>

        {review ? (
          <div className="flex flex-col gap-5">
            <div className="grid gap-4 rounded-3xl border border-border bg-card p-4 md:grid-cols-2">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium uppercase text-muted-foreground">
                  Product
                </span>
                <span className="font-medium">{review.productName}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium uppercase text-muted-foreground">
                  Customer
                </span>
                <span className="font-medium">{review.customerName}</span>
                <span className="text-xs text-muted-foreground">
                  {review.customerEmail}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium uppercase text-muted-foreground">
                  Rating
                </span>
                <span className="font-medium">{review.rating} / 5</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium uppercase text-muted-foreground">
                  Submitted
                </span>
                <span className="font-medium">
                  {formatDate(review.createdAt)}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium uppercase text-muted-foreground">
                  Status
                </span>
                <div>
                  <ReviewStatusBadge status={review.status} />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium uppercase text-muted-foreground">
                  Visibility
                </span>
                <span className="font-medium">
                  {review.isApproved ? "Live on storefront" : "Hidden"}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-3xl border border-border bg-card p-4">
              <span className="text-xs font-medium uppercase text-muted-foreground">
                Review
              </span>
              <p className="whitespace-pre-wrap text-sm leading-6 text-foreground">
                {review.body}
              </p>
            </div>
          </div>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          {review?.status !== "APPROVED" ? (
            <Button
              type="button"
              className="cursor-pointer"
              disabled={isPending}
              onClick={() => handleAction("approve")}
            >
              {isPending && activeMode === "approve" ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <CheckIcon data-icon="inline-start" />
              )}
              {isPending && activeMode === "approve"
                ? actionCopy.approve.label
                : "Approve"}
            </Button>
          ) : null}
          {review?.status !== "REJECTED" ? (
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer"
              disabled={isPending}
              onClick={() => handleAction("reject")}
            >
              {isPending && activeMode === "reject" ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <XIcon data-icon="inline-start" />
              )}
              {isPending && activeMode === "reject"
                ? actionCopy.reject.label
                : "Reject"}
            </Button>
          ) : null}
          <Button
            type="button"
            variant="destructive"
            className="cursor-pointer"
            disabled={isPending}
            onClick={() => handleAction("delete")}
          >
            {isPending && activeMode === "delete" ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2Icon data-icon="inline-start" />
            )}
            {isPending && activeMode === "delete"
              ? actionCopy.delete.label
              : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
