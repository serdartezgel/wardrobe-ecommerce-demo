"use client";

import {
  MoreHorizontalIcon,
  RotateCcwIcon,
  ShieldIcon,
  UserRoundXIcon,
} from "lucide-react";

import type { StaffActionMode } from "@/components/dashboard/management/staff-action-dialog";
import type { StaffRow } from "@/lib/db/queries/management.queries";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface StaffRowActionsProps {
  staff: StaffRow;
  currentUserId: string;
  onEditRole: (staff: StaffRow) => void;
  onAction: (staff: StaffRow, mode: StaffActionMode) => void;
}

export function StaffRowActions({
  staff,
  currentUserId,
  onEditRole,
  onAction,
}: StaffRowActionsProps) {
  const isCurrentUser = staff.id === currentUserId;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="cursor-pointer"
          aria-label={`Open actions for ${staff.email}`}
        >
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem
            disabled={isCurrentUser}
            onClick={() => onEditRole(staff)}
          >
            <ShieldIcon data-icon="inline-start" />
            Edit Role
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            disabled={isCurrentUser && !staff.isSuspended}
            variant={staff.isSuspended ? "default" : "destructive"}
            onClick={() =>
              onAction(staff, staff.isSuspended ? "reactivate" : "deactivate")
            }
          >
            {staff.isSuspended ? (
              <RotateCcwIcon data-icon="inline-start" />
            ) : (
              <UserRoundXIcon data-icon="inline-start" />
            )}
            {staff.isSuspended ? "Reactivate" : "Deactivate"}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
