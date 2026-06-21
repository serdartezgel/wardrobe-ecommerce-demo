"use client";

import { EditIcon, MoreHorizontalIcon, Trash2Icon } from "lucide-react";

import type { CollectionRow } from "@/lib/db/queries/collection.queries";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CollectionRowActionsProps {
  collection: CollectionRow;
  role: "admin" | "staff";
  onEdit: (collection: CollectionRow) => void;
  onDelete: (collection: CollectionRow) => void;
}

export function CollectionRowActions({
  collection,
  role,
  onEdit,
  onDelete,
}: CollectionRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="cursor-pointer"
          aria-label={`Open actions for ${collection.name}`}
        >
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => onEdit(collection)}>
            <EditIcon data-icon="inline-start" />
            Edit
          </DropdownMenuItem>
          {role === "admin" && (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onDelete(collection)}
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
