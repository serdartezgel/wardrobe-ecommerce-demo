"use client";

import { useState } from "react";

import {
  ReviewDetailDialog,
  type ReviewActionMode,
} from "@/components/dashboard/reviews/review-detail-dialog";
import { ReviewsTable } from "@/components/dashboard/reviews/reviews-table";
import type { ReviewRow } from "@/lib/db/queries/review.queries";

interface ReviewsManagerProps {
  reviews: ReviewRow[];
}

export function ReviewsManager({ reviews }: ReviewsManagerProps) {
  const [selectedReview, setSelectedReview] = useState<ReviewRow | null>(null);
  const [selectedMode, setSelectedMode] = useState<ReviewActionMode | null>(
    null
  );

  function handleOpen(review: ReviewRow, mode?: ReviewActionMode) {
    setSelectedReview(review);
    setSelectedMode(mode ?? null);
  }

  function handleDialogOpenChange(open: boolean) {
    if (open) return;
    setSelectedReview(null);
    setSelectedMode(null);
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-muted-foreground">
          Approve customer reviews before they go live.
        </p>
      </div>

      <ReviewsTable data={reviews} onOpen={handleOpen} />
      <ReviewDetailDialog
        review={selectedReview}
        mode={selectedMode}
        onOpenChange={handleDialogOpenChange}
      />
    </section>
  );
}
