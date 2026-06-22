import { StarIcon } from "lucide-react";

import type { PublicReview } from "@/lib/db/queries/review.queries";
import { formatDate } from "@/lib/utils/format";

type ReviewListProps = {
  reviews: PublicReview[];
};

export function ReviewList({ reviews }: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No approved reviews yet.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {reviews.map((review) => (
        <article
          key={review.id}
          className="flex flex-col gap-2 border-b border-border pb-4 last:border-b-0 last:pb-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-medium text-foreground">
                {review.customerName}
              </h3>
              <p className="text-xs text-muted-foreground">
                {formatDate(review.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-1 text-sm text-foreground">
              <StarIcon aria-hidden="true" className="fill-current" />
              <span>{review.rating}/5</span>
            </div>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            {review.body}
          </p>
        </article>
      ))}
    </div>
  );
}
