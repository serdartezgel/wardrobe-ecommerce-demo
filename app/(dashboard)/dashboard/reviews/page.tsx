import type { Metadata } from "next";
import {
  CheckCircleIcon,
  ClockIcon,
  MessagesSquareIcon,
  XCircleIcon,
} from "lucide-react";

import { ReviewsManager } from "@/components/dashboard/reviews/reviews-manager";
import { KpiCard } from "@/components/dashboard/overview/kpi-card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getReviewKpis, getReviews } from "@/lib/db/queries/review.queries";

export const metadata: Metadata = {
  title: "Reviews",
};

export default async function ReviewsPage() {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const [reviews, kpis] = await Promise.all([getReviews(), getReviewKpis()]);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Reviews</h1>
        <p className="text-sm text-muted-foreground">
          Moderate customer product reviews before they appear on the storefront.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={MessagesSquareIcon}
          label="Total Reviews"
          value={kpis.totalReviews.toLocaleString("en-US")}
          helper="Submitted customer reviews"
        />
        <KpiCard
          icon={ClockIcon}
          label="Pending Reviews"
          value={kpis.pendingReviews.toLocaleString("en-US")}
          helper="Waiting for moderation"
        />
        <KpiCard
          icon={CheckCircleIcon}
          label="Approved Reviews"
          value={kpis.approvedReviews.toLocaleString("en-US")}
          helper="Visible on storefront"
        />
        <KpiCard
          icon={XCircleIcon}
          label="Rejected Reviews"
          value={kpis.rejectedReviews.toLocaleString("en-US")}
          helper="Hidden after moderation"
        />
      </section>

      <ReviewsManager reviews={reviews} />
    </main>
  );
}
