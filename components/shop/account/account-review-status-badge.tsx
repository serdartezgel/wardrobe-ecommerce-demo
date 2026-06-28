import { Badge } from "@/components/ui/badge";
import type { ReviewStatusValue } from "@/lib/utils/review-status";
import {
  REVIEW_STATUS_CLASSES,
  REVIEW_STATUS_LABELS,
} from "@/lib/utils/review-status";

interface AccountReviewStatusBadgeProps {
  status: ReviewStatusValue;
}

export function AccountReviewStatusBadge({
  status,
}: AccountReviewStatusBadgeProps) {
  return (
    <Badge variant="secondary" className={REVIEW_STATUS_CLASSES[status]}>
      {REVIEW_STATUS_LABELS[status]}
    </Badge>
  );
}
