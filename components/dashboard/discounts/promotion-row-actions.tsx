"use client";

import { EditIcon, MoreHorizontalIcon, Trash2Icon } from "lucide-react";

import type { PromotionRow } from "@/lib/db/queries/discount.queries";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface PromotionRowActionsProps {
  promotion: PromotionRow;
  onEdit: (promotion: PromotionRow) => void;
  onDelete: (promotion: PromotionRow) => void;
}

export function PromotionRowActions({
  promotion,
  onEdit,
  onDelete,
}: PromotionRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="cursor-pointer"
          aria-label={`Open actions for ${promotion.name}`}
        >
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => onEdit(promotion)}>
            <EditIcon data-icon="inline-start" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => onDelete(promotion)}
          >
            <Trash2Icon data-icon="inline-start" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
