"use client";

import { useState } from "react";
import { RotateCcwIcon, ShieldOffIcon, Trash2Icon } from "lucide-react";

import {
  CustomerActionDialog,
  type CustomerActionMode,
} from "@/components/dashboard/customers/customer-action-dialog";
import type { CustomerRow } from "@/lib/db/queries/customer.queries";
import { Button } from "@/components/ui/button";

interface CustomerDetailActionsProps {
  customer: CustomerRow;
  role: "admin" | "staff";
}

export function CustomerDetailActions({
  customer,
  role,
}: CustomerDetailActionsProps) {
  const [mode, setMode] = useState<CustomerActionMode | null>(null);

  if (role !== "admin") {
    return (
      <p className="text-sm text-muted-foreground">
        Staff can view customer details. Account suspension and deletion are
        admin-only actions.
      </p>
    );
  }

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant={customer.isSuspended ? "default" : "destructive"}
          className="cursor-pointer"
          onClick={() =>
            setMode(customer.isSuspended ? "reactivate" : "suspend")
          }
        >
          {customer.isSuspended ? (
            <RotateCcwIcon data-icon="inline-start" />
          ) : (
            <ShieldOffIcon data-icon="inline-start" />
          )}
          {customer.isSuspended ? "Reactivate Account" : "Suspend Account"}
        </Button>
        <Button
          type="button"
          variant="destructive"
          className="cursor-pointer"
          onClick={() => setMode("delete")}
        >
          <Trash2Icon data-icon="inline-start" />
          Delete Account
        </Button>
      </div>
      <CustomerActionDialog
        target={mode ? customer : null}
        mode={mode}
        onOpenChange={(open) => {
          if (!open) setMode(null);
        }}
        redirectOnDelete
      />
    </>
  );
}
