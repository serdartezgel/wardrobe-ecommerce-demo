"use client";

import { EditIcon, MoreHorizontalIcon, Trash2Icon } from "lucide-react";

import type { CouponRow } from "@/lib/db/queries/discount.queries";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CouponRowActionsProps {
  coupon: CouponRow;
  onEdit: (coupon: CouponRow) => void;
  onDelete: (coupon: CouponRow) => void;
}

export function CouponRowActions({
  coupon,
  onEdit,
  onDelete,
}: CouponRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="cursor-pointer"
          aria-label={`Open actions for ${coupon.code}`}
        >
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => onEdit(coupon)}>
            <EditIcon data-icon="inline-start" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => onDelete(coupon)}
          >
            <Trash2Icon data-icon="inline-start" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
