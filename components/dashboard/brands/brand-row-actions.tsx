"use client";

import { EditIcon, MoreHorizontalIcon, Trash2Icon } from "lucide-react";

import type { BrandRow } from "@/lib/db/queries/brand.queries";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface BrandRowActionsProps {
  brand: BrandRow;
  role: "admin" | "staff";
  onEdit: (brand: BrandRow) => void;
  onDelete: (brand: BrandRow) => void;
}

export function BrandRowActions({
  brand,
  role,
  onEdit,
  onDelete,
}: BrandRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="cursor-pointer"
          aria-label={`Open actions for ${brand.name}`}
        >
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => onEdit(brand)}>
            <EditIcon data-icon="inline-start" />
            Edit
          </DropdownMenuItem>
          {role === "admin" && (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onDelete(brand)}
            >
              <Trash2Icon data-icon="inline-start" />
              Delete
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
