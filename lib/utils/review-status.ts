export const REVIEW_STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;

export type ReviewStatusValue = (typeof REVIEW_STATUSES)[number];

export const REVIEW_STATUS_LABELS: Record<ReviewStatusValue, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export const REVIEW_STATUS_CLASSES: Record<ReviewStatusValue, string> = {
  PENDING: "bg-review-pending-subtle text-review-pending",
  APPROVED: "bg-review-approved-subtle text-review-approved",
  REJECTED: "bg-review-rejected-subtle text-review-rejected",
};
