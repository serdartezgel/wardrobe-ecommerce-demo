"use client";

import { useTransition } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon, SaveIcon } from "lucide-react";
import { toast } from "sonner";

import { updateTaxShippingSettings } from "@/lib/db/actions/settings.action";
import type { StoreSettingsView } from "@/lib/db/queries/settings.queries";
import {
  taxShippingSettingsSchema,
  type TaxShippingSettingsInput,
} from "@/lib/validations/settings.validation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { ShippingTierRow } from "@/components/dashboard/settings/shipping-tier-row";

interface TaxShippingFormProps {
  settings: StoreSettingsView;
}

export function TaxShippingForm({ settings }: TaxShippingFormProps) {
  const [isPending, startTransition] = useTransition();
  const form = useForm<TaxShippingSettingsInput>({
    resolver: zodResolver(taxShippingSettingsSchema),
    defaultValues: {
      taxRatePercent: settings.taxRatePercent,
      shippingTiers: settings.shippingTiers,
    },
  });
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "shippingTiers",
  });

  function handleSubmit(values: TaxShippingSettingsInput) {
    startTransition(async () => {
      const result = await updateTaxShippingSettings(values);

      if (result.success) {
        toast.success("Tax and shipping settings saved.");
        form.reset(values);
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tax & Shipping</CardTitle>
        <CardDescription>
          Configure checkout tax calculation and the shipping tiers customers
          can choose from.
        </CardDescription>
      </CardHeader>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <CardContent className="pb-6">
          <FieldGroup>
            <Controller
              name="taxRatePercent"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Tax rate</FieldLabel>
                  <Input
                    id={field.name}
                    type="number"
                    min={0}
                    max={25}
                    step={0.01}
                    value={field.value}
                    aria-invalid={fieldState.invalid}
                    name={field.name}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    onChange={(event) =>
                      field.onChange(Number(event.target.value))
                    }
                  />
                  <FieldDescription>
                    Enter a percentage. For example, 8 means 8%.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-heading text-base font-medium">
                    Shipping tiers
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Fees and free-over thresholds are stored in cents.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="cursor-pointer"
                  onClick={() =>
                    append({
                      id: crypto.randomUUID(),
                      name: "New tier",
                      feeCents: 0,
                      freeOverCents: null,
                    })
                  }
                >
                  <PlusIcon data-icon="inline-start" />
                  Add Tier
                </Button>
              </div>
              <div className="flex flex-col gap-3">
                {fields.map((field, index) => (
                  <ShippingTierRow
                    key={field.id}
                    control={form.control}
                    index={index}
                    canRemove={fields.length > 1}
                    onRemove={() => remove(index)}
                  />
                ))}
              </div>
            </div>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" className="cursor-pointer" disabled={isPending}>
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <SaveIcon data-icon="inline-start" />
            )}
            Save Tax & Shipping
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
