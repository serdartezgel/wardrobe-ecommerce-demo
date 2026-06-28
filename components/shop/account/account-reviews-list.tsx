import Link from "next/link";
import { StarIcon } from "lucide-react";

import { AccountReviewStatusBadge } from "@/components/shop/account/account-review-status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { CustomerReview } from "@/lib/db/queries/account.queries";
import { formatDate, truncateText } from "@/lib/utils/format";

interface AccountReviewsListProps {
  reviews: CustomerReview[];
}

export function AccountReviewsList({ reviews }: AccountReviewsListProps) {
  if (reviews.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        You have not written any reviews yet.
      </p>
    );
  }

  return (
    <div className="grid gap-4">
      {reviews.map((review) => (
        <Card key={review.id}>
          <CardHeader>
            <CardTitle>{review.productName}</CardTitle>
            <CardDescription>
              Submitted {formatDate(review.createdAt)} · Updated{" "}
              {formatDate(review.updatedAt)}
            </CardDescription>
            <CardAction>
              <AccountReviewStatusBadge status={review.status} />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center gap-1 text-sm font-medium">
              {Array.from({ length: 5 }).map((_, index) => (
                <StarIcon
                  key={index}
                  className={
                    index < review.rating ? "fill-primary text-primary" : ""
                  }
                  aria-hidden="true"
                />
              ))}
              <span className="ml-2 text-muted-foreground">
                {review.rating}/5
              </span>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              {truncateText(review.body, 180)}
            </p>
            <Button asChild variant="outline" className="w-fit cursor-pointer">
              <Link href={`/${review.categorySlug}/${review.productSlug}`}>
                View Product
              </Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
