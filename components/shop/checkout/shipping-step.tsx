"use client";

import { Controller, type Control } from "react-hook-form";
import { TruckIcon } from "lucide-react";

import type { ShippingTierInput } from "@/lib/validations/settings.validation";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { formatCents } from "@/lib/utils/format";
import type { CheckoutFormValues } from "@/components/shop/checkout/types";

interface ShippingStepProps {
  control: Control<CheckoutFormValues>;
  shippingTiers: ShippingTierInput[];
  subtotalCents: number;
}

export function ShippingStep({
  control,
  shippingTiers,
  subtotalCents,
}: ShippingStepProps) {
  return (
    <Controller
      name="shippingTierId"
      control={control}
      render={({ field }) => (
        <RadioGroup
          value={field.value}
          onValueChange={field.onChange}
          className="gap-3"
        >
          {shippingTiers.map((tier) => {
            const freeOverCents = tier.freeOverCents ?? null;
            const isFree =
              freeOverCents !== null && subtotalCents >= freeOverCents;
            const feeLabel = isFree ? "Free" : formatCents(tier.feeCents);

            return (
              <label key={tier.id} className="cursor-pointer">
                <Card>
                  <CardContent className="flex items-center gap-3 p-4">
                    <RadioGroupItem value={tier.id} />
                    <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <TruckIcon />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-heading text-base font-semibold text-foreground">
                          {tier.name}
                        </p>
                        <p className="text-sm font-semibold text-foreground">
                          {feeLabel}
                        </p>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {freeOverCents === null
                          ? "No free-shipping threshold."
                          : `Free over ${formatCents(freeOverCents)}.`}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </label>
            );
          })}
        </RadioGroup>
      )}
    />
  );
}
