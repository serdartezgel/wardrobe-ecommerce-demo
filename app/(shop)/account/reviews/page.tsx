import type { Metadata } from "next";

import { AccountReviewsList } from "@/components/shop/account/account-reviews-list";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getCustomerReviews } from "@/lib/db/queries/account.queries";

export const metadata: Metadata = {
  title: "Reviews",
};

export default async function AccountReviewsPage() {
  const session = await requireAuth();
  requireRole(session, "customer");

  const reviews = await getCustomerReviews(session.user.id);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Reviews</h1>
        <p className="text-sm text-muted-foreground">
          Track submitted reviews and open products to make edits.
        </p>
      </div>
      <AccountReviewsList reviews={reviews} />
    </main>
  );
}
