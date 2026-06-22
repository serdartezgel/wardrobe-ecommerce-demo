"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "nextjs-toploader/app";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { submitReview } from "@/lib/db/actions/review.action";
import type { CustomerProductState } from "@/lib/db/queries/product.queries";
import { cn } from "@/lib/utils";

type ReviewFormProps = {
  productId: string;
  existingReview: CustomerProductState["review"];
  userRole?: string;
};

export function ReviewForm({
  productId,
  existingReview,
  userRole,
}: ReviewFormProps) {
  const [rating, setRating] = useState(String(existingReview?.rating ?? 5));
  const [body, setBody] = useState(existingReview?.body ?? "");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  if (!userRole) {
    return (
      <div className="flex flex-col gap-3 rounded-3xl border border-border p-4">
        <p className="text-sm text-muted-foreground">
          Sign in as a customer to write a review.
        </p>
        <Button asChild variant="outline" className="w-fit cursor-pointer">
          <Link href="/sign-in">Sign in</Link>
        </Button>
      </div>
    );
  }

  if (userRole !== "customer") {
    return (
      <p className="text-sm text-muted-foreground">
        Store team accounts can read reviews but cannot submit them.
      </p>
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await submitReview({
        productId,
        rating: Number(rating),
        body,
      });

      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      toast.success(
        existingReview
          ? "Review updated and sent for moderation."
          : "Review submitted for moderation."
      );
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex max-w-2xl flex-col gap-4 rounded-3xl border border-border p-4"
    >
      <div className="flex flex-col gap-1">
        <h3 className="font-heading text-lg font-semibold text-foreground">
          {existingReview ? "Edit Your Review" : "Write a Review"}
        </h3>
        <p className="text-sm text-muted-foreground">
          {existingReview
            ? "Editing sends your review back to pending moderation."
            : "Reviews appear after moderation."}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="rating" className="text-sm font-medium text-foreground">
          Rating
        </label>
        <select
          id="rating"
          value={rating}
          onChange={(event) => setRating(event.target.value)}
          className="h-9 w-fit rounded-3xl border border-transparent bg-input/50 px-3 py-1 text-sm text-foreground shadow-none outline-none transition-[color,box-shadow,background-color] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} stars
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="review" className="text-sm font-medium text-foreground">
          Review
        </label>
        <textarea
          id="review"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          minLength={10}
          maxLength={2000}
          rows={5}
          required
          className={cn(
            "min-h-32 rounded-3xl border border-border bg-transparent px-3 py-2 text-sm text-foreground shadow-none outline-none transition-[color,box-shadow,background-color]",
            "placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
          )}
        />
      </div>
      <Button
        type="submit"
        disabled={isPending}
        className="w-fit cursor-pointer"
      >
        {isPending ? <Spinner data-icon="inline-start" /> : null}
        {existingReview ? "Update Review" : "Submit Review"}
      </Button>
    </form>
  );
}
