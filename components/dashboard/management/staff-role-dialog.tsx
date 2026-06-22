"use client";

import { useEffect, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldIcon } from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { toast } from "sonner";

import { updateStaffRole } from "@/lib/db/actions/management.action";
import type { StaffRow } from "@/lib/db/queries/management.queries";
import {
  updateStaffRoleSchema,
  type UpdateStaffRoleInput,
} from "@/lib/validations/management.validation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";

interface StaffRoleDialogProps {
  target: StaffRow | null;
  onOpenChange: (open: boolean) => void;
}

export function StaffRoleDialog({
  target,
  onOpenChange,
}: StaffRoleDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const form = useForm<UpdateStaffRoleInput>({
    resolver: zodResolver(updateStaffRoleSchema),
    defaultValues: {
      id: "",
      role: "staff",
    },
  });

  useEffect(() => {
    if (!target) return;
    form.reset({ id: target.id, role: target.role });
  }, [form, target]);

  function onSubmit(values: UpdateStaffRoleInput) {
    startTransition(async () => {
      const result = await updateStaffRole(values);

      if (result.success) {
        toast.success("Staff role updated.");
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Dialog open={target !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Role</DialogTitle>
          <DialogDescription>
            Update dashboard access for{" "}
            <span className="font-medium text-foreground">{target?.email}</span>.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
          <FieldGroup>
            <Controller
              name="role"
              control={form.control}
              render={({ field, fieldState }) => (
                <FieldSet data-invalid={fieldState.invalid}>
                  <FieldLegend>Role</FieldLegend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(["staff", "admin"] as const).map((role) => (
                      <Field key={role} orientation="horizontal">
                        <input
                          id={`role-${role}`}
                          type="radio"
                          name={field.name}
                          value={role}
                          checked={field.value === role}
                          onChange={() => field.onChange(role)}
                          disabled={isPending}
                          className="accent-primary"
                        />
                        <FieldLabel htmlFor={`role-${role}`}>
                          {role === "admin" ? "Admin" : "Staff"}
                        </FieldLabel>
                      </Field>
                    ))}
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </FieldSet>
              )}
            />
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="cursor-pointer" disabled={isPending}>
              {isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <ShieldIcon data-icon="inline-start" />
              )}
              Save Role
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
