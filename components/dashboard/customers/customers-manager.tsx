"use client";

import { useState } from "react";

import {
  CustomerActionDialog,
  type CustomerActionMode,
} from "@/components/dashboard/customers/customer-action-dialog";
import { CustomersTable } from "@/components/dashboard/customers/customers-table";
import type { CustomerRow } from "@/lib/db/queries/customer.queries";

interface CustomersManagerProps {
  customers: CustomerRow[];
  role: "admin" | "staff";
}

export function CustomersManager({ customers, role }: CustomersManagerProps) {
  const [actionTarget, setActionTarget] = useState<CustomerRow | null>(null);
  const [actionMode, setActionMode] = useState<CustomerActionMode | null>(null);

  function handleAction(customer: CustomerRow, mode: CustomerActionMode) {
    setActionTarget(customer);
    setActionMode(mode);
  }

  function handleDialogOpenChange(open: boolean) {
    if (open) return;
    setActionTarget(null);
    setActionMode(null);
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-muted-foreground">
          View and manage registered customers.
        </p>
      </div>

      <CustomersTable data={customers} role={role} onAction={handleAction} />
      <CustomerActionDialog
        target={actionTarget}
        mode={actionMode}
        onOpenChange={handleDialogOpenChange}
      />
    </section>
  );
}
