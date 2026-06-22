"use client";

import Link from "next/link";
import {
  EyeIcon,
  MoreHorizontalIcon,
  RotateCcwIcon,
  ShieldOffIcon,
  Trash2Icon,
} from "lucide-react";

import type {
  CustomerActionMode,
} from "@/components/dashboard/customers/customer-action-dialog";
import type { CustomerRow } from "@/lib/db/queries/customer.queries";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CustomerRowActionsProps {
  customer: CustomerRow;
  role: "admin" | "staff";
  onAction: (customer: CustomerRow, mode: CustomerActionMode) => void;
}

export function CustomerRowActions({
  customer,
  role,
  onAction,
}: CustomerRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="cursor-pointer"
          aria-label={`Open actions for ${customer.email}`}
        >
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href={`/dashboard/customers/${customer.id}`}>
              <EyeIcon data-icon="inline-start" />
              View
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        {role === "admin" && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() =>
                  onAction(
                    customer,
                    customer.isSuspended ? "reactivate" : "suspend"
                  )
                }
              >
                {customer.isSuspended ? (
                  <RotateCcwIcon data-icon="inline-start" />
                ) : (
                  <ShieldOffIcon data-icon="inline-start" />
                )}
                {customer.isSuspended ? "Reactivate" : "Suspend"}
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={() => onAction(customer, "delete")}
              >
                <Trash2Icon data-icon="inline-start" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
