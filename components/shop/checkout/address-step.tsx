"use client";

import { Controller, type Control, type FieldErrors } from "react-hook-form";
import { MapPinIcon, PlusIcon } from "lucide-react";

import type { CheckoutAddress } from "@/lib/db/queries/checkout.queries";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { CheckoutFormValues } from "@/components/shop/checkout/types";

interface AddressStepProps {
  addressMode: "saved" | "new";
  addresses: CheckoutAddress[];
  control: Control<CheckoutFormValues>;
  errors: FieldErrors<CheckoutFormValues>;
  savedAddressId: string;
  onAddressModeChange: (mode: "saved" | "new") => void;
  onSavedAddressChange: (addressId: string) => void;
}

export function AddressStep({
  addressMode,
  addresses,
  control,
  errors,
  savedAddressId,
  onAddressModeChange,
  onSavedAddressChange,
}: AddressStepProps) {
  return (
    <div className="flex flex-col gap-5">
      <RadioGroup
        value={addressMode === "new" ? "new" : savedAddressId}
        onValueChange={(value) => {
          if (value === "new") {
            onAddressModeChange("new");
            return;
          }

          onSavedAddressChange(value);
          onAddressModeChange("saved");
        }}
        className="gap-3"
      >
        {addresses.map((address) => (
          <label key={address.id} className="cursor-pointer">
            <Card>
              <CardContent className="flex gap-3 p-4">
                <RadioGroupItem value={address.id} />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading text-base font-semibold text-foreground">
                      {address.label || "Saved address"}
                    </p>
                    {address.isDefault && <Badge variant="secondary">Default</Badge>}
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ""}
                    <br />
                    {address.city}, {address.state} {address.postalCode}
                    <br />
                    {address.country}
                  </p>
                </div>
              </CardContent>
            </Card>
          </label>
        ))}
        <label className="cursor-pointer">
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <RadioGroupItem value="new" />
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <PlusIcon />
                </div>
                <div>
                  <p className="font-heading text-base font-semibold text-foreground">
                    Add a new address
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Save it to your account while placing this order.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </label>
      </RadioGroup>

      <Controller
        name="addressMode"
        control={control}
        render={({ field }) =>
          field.value === "new" ? (
              <Card>
              <CardContent className="p-4">
                <div className="mb-4 flex items-center gap-2">
                  <MapPinIcon data-icon="inline-start" />
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    New delivery address
                  </h2>
                </div>
                <FieldGroup>
                  <Controller
                    name="newAddress.label"
                    control={control}
                    render={({ field: inputField, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={inputField.name}>Label</FieldLabel>
                        <Input
                          id={inputField.name}
                          aria-invalid={fieldState.invalid}
                          placeholder="Home"
                          {...inputField}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                  <Controller
                    name="newAddress.line1"
                    control={control}
                    render={({ field: inputField, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={inputField.name}>
                          Address line 1
                        </FieldLabel>
                        <Input
                          id={inputField.name}
                          aria-invalid={fieldState.invalid}
                          {...inputField}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                  <Controller
                    name="newAddress.line2"
                    control={control}
                    render={({ field: inputField, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={inputField.name}>
                          Address line 2
                        </FieldLabel>
                        <Input
                          id={inputField.name}
                          aria-invalid={fieldState.invalid}
                          {...inputField}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                  <div className="grid gap-4 md:grid-cols-3">
                    <Controller
                      name="newAddress.city"
                      control={control}
                      render={({ field: inputField, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={inputField.name}>City</FieldLabel>
                          <Input
                            id={inputField.name}
                            aria-invalid={fieldState.invalid}
                            {...inputField}
                          />
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />
                    <Controller
                      name="newAddress.state"
                      control={control}
                      render={({ field: inputField, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={inputField.name}>State</FieldLabel>
                          <Input
                            id={inputField.name}
                            aria-invalid={fieldState.invalid}
                            {...inputField}
                          />
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />
                    <Controller
                      name="newAddress.postalCode"
                      control={control}
                      render={({ field: inputField, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={inputField.name}>
                            Postal code
                          </FieldLabel>
                          <Input
                            id={inputField.name}
                            aria-invalid={fieldState.invalid}
                            {...inputField}
                          />
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />
                  </div>
                  <Controller
                    name="newAddress.country"
                    control={control}
                    render={({ field: inputField, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={inputField.name}>Country</FieldLabel>
                        <Input
                          id={inputField.name}
                          aria-invalid={fieldState.invalid}
                          {...inputField}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                </FieldGroup>
              </CardContent>
            </Card>
          ) : (
            <></>
          )
        }
      />
      {errors.savedAddressId && (
        <p className="text-sm text-destructive">
          {errors.savedAddressId.message}
        </p>
      )}
    </div>
  );
}
