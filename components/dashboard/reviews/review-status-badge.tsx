import type { ReviewStatusValue } from "@/lib/utils/review-status";
import {
  REVIEW_STATUS_CLASSES,
  REVIEW_STATUS_LABELS,
} from "@/lib/utils/review-status";
import { Badge } from "@/components/ui/badge";

interface ReviewStatusBadgeProps {
  status: ReviewStatusValue;
}

export function ReviewStatusBadge({ status }: ReviewStatusBadgeProps) {
  return (
    <Badge variant="secondary" className={REVIEW_STATUS_CLASSES[status]}>
      {REVIEW_STATUS_LABELS[status]}
    </Badge>
  );
}
