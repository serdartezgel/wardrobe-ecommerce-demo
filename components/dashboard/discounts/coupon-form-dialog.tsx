"use client";

import { useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { zodResolver } from "@hookform/resolvers/zod";
import { SaveIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  createCoupon,
  updateCoupon,
} from "@/lib/db/actions/discount.action";
import type {
  CouponRow,
  DiscountOption,
} from "@/lib/db/queries/discount.queries";
import {
  couponFormSchema,
  type CouponFormInput,
} from "@/lib/validations/discount.validation";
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  formatDiscountInput,
  formatMoneyInput,
  toDateTimeLocalInput,
} from "@/components/dashboard/discounts/discount-format";

export type CouponDialogMode =
  | { type: "create" }
  | { type: "edit"; coupon: CouponRow }
  | null;

interface CouponFormDialogProps {
  mode: CouponDialogMode;
  collections: DiscountOption[];
  onOpenChange: (open: boolean) => void;
}

export function CouponFormDialog({
  mode,
  collections,
  onOpenChange,
}: CouponFormDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const coupon = mode?.type === "edit" ? mode.coupon : null;
  const form = useForm<CouponFormInput>({
    resolver: zodResolver(couponFormSchema),
    values: {
      id: coupon?.id,
      code: coupon?.code ?? "",
      type: coupon?.type ?? "PERCENTAGE",
      value: formatDiscountInput(coupon?.type ?? null, coupon?.valueCents ?? null) ?? 10,
      minPurchase: formatMoneyInput(coupon?.minPurchaseCents ?? null),
      maxDiscount: formatMoneyInput(coupon?.maxDiscountCents ?? null),
      usageLimit: coupon?.usageLimit ?? undefined,
      validFrom: coupon ? toDateTimeLocalInput(coupon.validFrom) : "",
      validUntil: coupon ? toDateTimeLocalInput(coupon.validUntil) : "",
      isActive: coupon?.isActive ?? true,
      collectionIds: coupon?.collectionIds ?? [],
    },
  });
  // eslint-disable-next-line react-hooks/incompatible-library
  const discountType = form.watch("type");

  function handleSubmit(values: CouponFormInput) {
    const submit = coupon
      ? updateCoupon({ ...values, id: coupon.id })
      : createCoupon(values);

    startTransition(async () => {
      const result = await submit;

      if (result.success) {
        toast.success(coupon ? "Coupon updated." : "Coupon created.");
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Dialog open={mode !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{coupon ? "Edit Coupon" : "Add Coupon"}</DialogTitle>
          <DialogDescription>
            Configure a code-based discount and optional collection scope.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-6"
        >
          <FieldGroup>
            <Controller
              name="code"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Code</FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    {...field}
                    onChange={(event) =>
                      field.onChange(event.target.value.toUpperCase())
                    }
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="type"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Type</FieldLabel>
                  <select
                    id={field.name}
                    value={field.value}
                    aria-invalid={fieldState.invalid}
                    className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    onBlur={field.onBlur}
                    onChange={field.onChange}
                  >
                    <option value="PERCENTAGE">Percentage</option>
                    <option value="FIXED_AMOUNT">Fixed Amount</option>
                  </select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="value"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {discountType === "PERCENTAGE"
                      ? "Percentage"
                      : "Amount"}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    type="number"
                    min="0"
                    step={discountType === "PERCENTAGE" ? "1" : "0.01"}
                    value={field.value}
                    aria-invalid={fieldState.invalid}
                    onBlur={field.onBlur}
                    onChange={(event) =>
                      field.onChange(Number(event.target.value))
                    }
                  />
                  <FieldDescription>
                    {discountType === "PERCENTAGE"
                      ? "Enter a whole percent, such as 15."
                      : "Enter a dollar amount, such as 20."}
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <MoneyField
                control={form.control}
                name="minPurchase"
                label="Min Purchase"
              />
              <MoneyField
                control={form.control}
                name="maxDiscount"
                label="Max Discount"
              />
            </div>
            <NumberField
              control={form.control}
              name="usageLimit"
              label="Usage Limit"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <DateField
                control={form.control}
                name="validFrom"
                label="Valid From"
              />
              <DateField
                control={form.control}
                name="validUntil"
                label="Valid Until"
              />
            </div>
            <Controller
              name="isActive"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  orientation="horizontal"
                  data-invalid={fieldState.invalid}
                >
                  <input
                    id={field.name}
                    type="checkbox"
                    checked={field.value}
                    aria-invalid={fieldState.invalid}
                    className="size-4 rounded border-input accent-primary"
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.checked)}
                  />
                  <FieldLabel htmlFor={field.name}>Active</FieldLabel>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="collectionIds"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Collection Scope</FieldLabel>
                  <div className="max-h-56 overflow-y-auto rounded-3xl border border-border">
                    {collections.map((collection) => (
                      <label
                        key={collection.id}
                        className="flex cursor-pointer items-center gap-3 border-b border-border p-3 last:border-b-0 hover:bg-muted/50"
                      >
                        <input
                          type="checkbox"
                          checked={field.value.includes(collection.id)}
                          className="size-4 rounded border-input accent-primary"
                          onChange={(event) => {
                            const nextValue = event.target.checked
                              ? [...field.value, collection.id]
                              : field.value.filter((id) => id !== collection.id);
                            field.onChange(nextValue);
                          }}
                        />
                        <span className="text-sm font-medium">
                          {collection.name}
                        </span>
                      </label>
                    ))}
                  </div>
                  <FieldDescription>
                    Leave empty to make this coupon storewide.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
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
            <Button
              type="submit"
              disabled={isPending}
              className="cursor-pointer"
            >
              {isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <SaveIcon data-icon="inline-start" />
              )}
              {coupon ? "Save Coupon" : "Create Coupon"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type FieldName = "minPurchase" | "maxDiscount" | "usageLimit" | "validFrom" | "validUntil";

interface TypedFieldProps {
  control: ReturnType<typeof useForm<CouponFormInput>>["control"];
  name: FieldName;
  label: string;
}

function MoneyField({ control, name, label }: TypedFieldProps) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <Input
            id={field.name}
            type="number"
            min="0"
            step="0.01"
            value={field.value ?? ""}
            aria-invalid={fieldState.invalid}
            onBlur={field.onBlur}
            onChange={(event) =>
              field.onChange(
                event.target.value === "" ? undefined : Number(event.target.value)
              )
            }
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

function NumberField({ control, name, label }: TypedFieldProps) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <Input
            id={field.name}
            type="number"
            min="0"
            step="1"
            value={field.value ?? ""}
            aria-invalid={fieldState.invalid}
            onBlur={field.onBlur}
            onChange={(event) =>
              field.onChange(
                event.target.value === "" ? undefined : Number(event.target.value)
              )
            }
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

function DateField({ control, name, label }: TypedFieldProps) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <Input
            id={field.name}
            type="datetime-local"
            value={field.value ?? ""}
            aria-invalid={fieldState.invalid}
            onBlur={field.onBlur}
            onChange={field.onChange}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
