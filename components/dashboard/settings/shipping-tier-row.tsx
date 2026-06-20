"use client";

import type { Control } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Trash2Icon } from "lucide-react";

import type { TaxShippingSettingsInput } from "@/lib/validations/settings.validation";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface ShippingTierRowProps {
  control: Control<TaxShippingSettingsInput>;
  index: number;
  canRemove: boolean;
  onRemove: () => void;
}

export function ShippingTierRow({
  control,
  index,
  canRemove,
  onRemove,
}: ShippingTierRowProps) {
  return (
    <div className="grid gap-3 rounded-3xl border border-border p-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
      <Controller
        name={`shippingTiers.${index}.name`}
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Name</FieldLabel>
            <Input
              id={field.name}
              aria-invalid={fieldState.invalid}
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        name={`shippingTiers.${index}.feeCents`}
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Fee cents</FieldLabel>
            <Input
              id={field.name}
              type="number"
              min={0}
              step={1}
              value={field.value}
              aria-invalid={fieldState.invalid}
              name={field.name}
              ref={field.ref}
              onBlur={field.onBlur}
              onChange={(event) => field.onChange(Number(event.target.value))}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        name={`shippingTiers.${index}.freeOverCents`}
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Free over cents</FieldLabel>
            <Input
              id={field.name}
              type="number"
              min={0}
              step={1}
              value={field.value ?? ""}
              aria-invalid={fieldState.invalid}
              onBlur={field.onBlur}
              onChange={(event) =>
                field.onChange(
                  event.target.value === "" ? null : Number(event.target.value)
                )
              }
              name={field.name}
              ref={field.ref}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={onRemove}
        disabled={!canRemove}
        aria-label="Remove shipping tier"
      >
        <Trash2Icon />
      </Button>
    </div>
  );
}
