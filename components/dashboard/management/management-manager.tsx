"use client";

import { useState } from "react";
import { UserPlusIcon } from "lucide-react";

import { InviteStaffDialog } from "@/components/dashboard/management/invite-staff-dialog";
import {
  StaffActionDialog,
  type StaffActionMode,
} from "@/components/dashboard/management/staff-action-dialog";
import { StaffRoleDialog } from "@/components/dashboard/management/staff-role-dialog";
import { StaffTable } from "@/components/dashboard/management/staff-table";
import { Button } from "@/components/ui/button";
import type { StaffRow } from "@/lib/db/queries/management.queries";

interface ManagementManagerProps {
  staff: StaffRow[];
  currentUserId: string;
}

export function ManagementManager({
  staff,
  currentUserId,
}: ManagementManagerProps) {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [roleTarget, setRoleTarget] = useState<StaffRow | null>(null);
  const [actionTarget, setActionTarget] = useState<StaffRow | null>(null);
  const [actionMode, setActionMode] = useState<StaffActionMode | null>(null);

  function handleAction(target: StaffRow, mode: StaffActionMode) {
    setActionTarget(target);
    setActionMode(mode);
  }

  function handleActionOpenChange(open: boolean) {
    if (open) return;
    setActionTarget(null);
    setActionMode(null);
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-muted-foreground">
          Invite staff, update dashboard access, and deactivate internal
          accounts.
        </p>
        <Button
          type="button"
          className="w-full cursor-pointer sm:w-auto"
          onClick={() => setInviteOpen(true)}
        >
          <UserPlusIcon data-icon="inline-start" />
          Invite Staff
        </Button>
      </div>

      <StaffTable
        data={staff}
        currentUserId={currentUserId}
        onEditRole={setRoleTarget}
        onAction={handleAction}
      />
      <InviteStaffDialog open={inviteOpen} onOpenChange={setInviteOpen} />
      <StaffRoleDialog
        target={roleTarget}
        onOpenChange={(open) => {
          if (!open) setRoleTarget(null);
        }}
      />
      <StaffActionDialog
        target={actionTarget}
        mode={actionMode}
        onOpenChange={handleActionOpenChange}
      />
    </section>
  );
}
