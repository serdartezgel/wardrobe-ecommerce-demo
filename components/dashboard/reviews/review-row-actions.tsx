"use client";

import {
  CheckIcon,
  EyeIcon,
  MoreHorizontalIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";

import type { ReviewActionMode } from "@/components/dashboard/reviews/review-detail-dialog";
import type { ReviewRow } from "@/lib/db/queries/review.queries";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ReviewRowActionsProps {
  review: ReviewRow;
  onOpen: (review: ReviewRow, mode?: ReviewActionMode) => void;
}

export function ReviewRowActions({ review, onOpen }: ReviewRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="cursor-pointer"
          aria-label={`Open actions for review by ${review.customerName}`}
        >
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => onOpen(review)}>
            <EyeIcon data-icon="inline-start" />
            Open Review
          </DropdownMenuItem>
          {review.status !== "APPROVED" ? (
            <DropdownMenuItem onClick={() => onOpen(review, "approve")}>
              <CheckIcon data-icon="inline-start" />
              Approve
            </DropdownMenuItem>
          ) : null}
          {review.status !== "REJECTED" ? (
            <DropdownMenuItem onClick={() => onOpen(review, "reject")}>
              <XIcon data-icon="inline-start" />
              Reject
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem
            onClick={() => onOpen(review, "delete")}
            variant="destructive"
          >
            <Trash2Icon data-icon="inline-start" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
