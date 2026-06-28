"use client";

import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EditIcon, MapPinIcon, PlusIcon, StarIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import {
  addAddress,
  deleteAddress,
  setDefaultAddress,
  updateAddress,
} from "@/lib/db/actions/account.action";
import type { CustomerAddress } from "@/lib/db/queries/account.queries";
import {
  addressSchema,
  type AddressInput,
} from "@/lib/validations/account.validation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

interface AccountAddressesManagerProps {
  addresses: CustomerAddress[];
}

const emptyAddress: AddressInput = {
  label: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "United States",
};

export function AccountAddressesManager({
  addresses,
}: AccountAddressesManagerProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold">Addresses</h1>
          <p className="text-sm text-muted-foreground">
            Manage saved delivery addresses for checkout.
          </p>
        </div>
        <AddressDialog mode="create" />
      </div>

      {addresses.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No saved addresses yet.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <AddressCard key={address.id} address={address} />
          ))}
        </div>
      )}
    </div>
  );
}

function AddressCard({ address }: { address: CustomerAddress }) {
  const [isPending, startTransition] = useTransition();
  const lines = [
    address.line1,
    address.line2,
    [address.city, address.state, address.postalCode].filter(Boolean).join(", "),
    address.country,
  ].filter(Boolean);

  function handleSetDefault(): void {
    startTransition(async () => {
      const result = await setDefaultAddress({ id: address.id });

      if (result.success) {
        toast.success("Default address updated.");
      } else {
        toast.error(result.error.message);
      }
    });
  }

  function handleDelete(): void {
    startTransition(async () => {
      const result = await deleteAddress({ id: address.id });

      if (result.success) {
        toast.success("Address deleted.");
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex min-w-0 items-center gap-2">
          <MapPinIcon data-icon="inline-start" />
          <span className="truncate">{address.label || "Delivery address"}</span>
        </CardTitle>
        <CardDescription>
          {address.isDefault ? "Default delivery address" : "Saved address"}
        </CardDescription>
        <CardAction>
          {address.isDefault && <Badge variant="secondary">Default</Badge>}
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-1 text-sm text-muted-foreground">
          {lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <AddressDialog mode="edit" address={address} />
          {!address.isDefault && (
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer"
              disabled={isPending}
              onClick={handleSetDefault}
            >
              {isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <StarIcon data-icon="inline-start" />
              )}
              Make Default
            </Button>
          )}
          <Button
            type="button"
            variant="destructive"
            className="cursor-pointer"
            disabled={isPending}
            onClick={handleDelete}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2Icon data-icon="inline-start" />
            )}
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function AddressDialog({
  mode,
  address,
}: {
  mode: "create" | "edit";
  address?: CustomerAddress;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const form = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: address
      ? {
          label: address.label ?? "",
          line1: address.line1,
          line2: address.line2 ?? "",
          city: address.city,
          state: address.state,
          postalCode: address.postalCode,
          country: address.country,
        }
      : emptyAddress,
  });

  function handleSubmit(values: AddressInput): void {
    startTransition(async () => {
      const result =
        mode === "create"
          ? await addAddress(values)
          : await updateAddress({ id: address!.id, ...values });

      if (result.success) {
        toast.success(mode === "create" ? "Address added." : "Address saved.");
        form.reset(mode === "create" ? emptyAddress : values);
        setOpen(false);
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant={mode === "create" ? "default" : "outline"}
          className="cursor-pointer"
        >
          {mode === "create" ? (
            <PlusIcon data-icon="inline-start" />
          ) : (
            <EditIcon data-icon="inline-start" />
          )}
          {mode === "create" ? "Add Address" : "Edit"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Add Address" : "Edit Address"}
          </DialogTitle>
          <DialogDescription>
            Saved addresses can be selected during checkout.
          </DialogDescription>
        </DialogHeader>
        <form
          id={`${mode}-address-form-${address?.id ?? "new"}`}
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-6"
        >
          <FieldGroup className="gap-4">
            <AddressField control={form.control} name="label" label="Label" />
            <AddressField
              control={form.control}
              name="line1"
              label="Address Line 1"
            />
            <AddressField
              control={form.control}
              name="line2"
              label="Address Line 2"
            />
            <div className="grid gap-4 md:grid-cols-3">
              <AddressField control={form.control} name="city" label="City" />
              <AddressField control={form.control} name="state" label="State" />
              <AddressField
                control={form.control}
                name="postalCode"
                label="Postal Code"
              />
            </div>
            <AddressField control={form.control} name="country" label="Country" />
          </FieldGroup>
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" className="cursor-pointer">
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="submit"
            form={`${mode}-address-form-${address?.id ?? "new"}`}
            className="cursor-pointer"
            disabled={isPending}
          >
            {isPending && <Spinner data-icon="inline-start" />}
            Save Address
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddressField({
  control,
  name,
  label,
}: {
  control: ReturnType<typeof useForm<AddressInput>>["control"];
  name: keyof AddressInput;
  label: string;
}) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <Input id={field.name} aria-invalid={fieldState.invalid} {...field} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
