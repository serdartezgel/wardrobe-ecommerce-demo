"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { zodResolver } from "@hookform/resolvers/zod";
import { SaveIcon } from "lucide-react";
import { Controller, useForm, type Control } from "react-hook-form";
import { toast } from "sonner";

import {
  createPromotion,
  updatePromotion,
} from "@/lib/db/actions/discount.action";
import type {
  DiscountFormOptions,
  DiscountOption,
  ProductDiscountOption,
  PromotionRow,
} from "@/lib/db/queries/discount.queries";
import {
  promotionFormSchema,
  type PromotionFormInput,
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

export type PromotionDialogMode =
  | { type: "create" }
  | { type: "edit"; promotion: PromotionRow }
  | null;

interface PromotionFormDialogProps {
  mode: PromotionDialogMode;
  options: DiscountFormOptions;
  onOpenChange: (open: boolean) => void;
}

type ScopeFieldName =
  | "categoryIds"
  | "brandIds"
  | "productIds"
  | "collectionIds";

export function PromotionFormDialog({
  mode,
  options,
  onOpenChange,
}: PromotionFormDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const promotion = mode?.type === "edit" ? mode.promotion : null;
  const form = useForm<PromotionFormInput>({
    resolver: zodResolver(promotionFormSchema),
    values: {
      id: promotion?.id,
      name: promotion?.name ?? "",
      code: promotion?.code ?? "",
      type: promotion?.type ?? "PRODUCT_DISCOUNT",
      discountType: promotion?.discountType ?? "PERCENTAGE",
      discountValue:
        formatDiscountInput(
          promotion?.discountType ?? null,
          promotion?.discountValueCents ?? null
        ) ?? 10,
      minPurchase: formatMoneyInput(promotion?.minPurchaseCents ?? null),
      maxDiscount: formatMoneyInput(promotion?.maxDiscountCents ?? null),
      usageLimit: promotion?.usageLimit ?? undefined,
      validFrom: promotion ? toDateTimeLocalInput(promotion.validFrom) : "",
      validUntil: promotion ? toDateTimeLocalInput(promotion.validUntil) : "",
      isActive: promotion?.isActive ?? true,
      applyToAllProducts: promotion?.applyToAllProducts ?? false,
      excludeSaleItems: promotion?.excludeSaleItems ?? false,
      categoryIds: promotion?.categoryIds ?? [],
      brandIds: promotion?.brandIds ?? [],
      productIds: promotion?.productIds ?? [],
      collectionIds: promotion?.collectionIds ?? [],
    },
  });
  // eslint-disable-next-line react-hooks/incompatible-library
  const promotionType = form.watch("type");
  const discountType = form.watch("discountType");
  const applyToAllProducts = form.watch("applyToAllProducts");

  function handleSubmit(values: PromotionFormInput) {
    const submit = promotion
      ? updatePromotion({ ...values, id: promotion.id })
      : createPromotion(values);

    startTransition(async () => {
      const result = await submit;

      if (result.success) {
        toast.success(
          promotion ? "Promotion updated." : "Promotion created."
        );
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Dialog open={mode !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {promotion ? "Edit Promotion" : "Add Promotion"}
          </DialogTitle>
          <DialogDescription>
            Configure an automatic discount rule and its storefront scope.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-6"
        >
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="code"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Code</FieldLabel>
                  <Input
                    id={field.name}
                    value={field.value ?? ""}
                    aria-invalid={fieldState.invalid}
                    onBlur={field.onBlur}
                    onChange={(event) =>
                      field.onChange(event.target.value.toUpperCase())
                    }
                  />
                  <FieldDescription>
                    Optional internal or storefront campaign code.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                control={form.control}
                name="type"
                label="Promotion Type"
                options={[
                  ["PRODUCT_DISCOUNT", "Product Discount"],
                  ["FREE_SHIPPING", "Free Shipping"],
                  ["CART_DISCOUNT", "Cart Discount"],
                ]}
              />
              {promotionType !== "FREE_SHIPPING" && (
                <SelectField
                  control={form.control}
                  name="discountType"
                  label="Discount Type"
                  options={[
                    ["PERCENTAGE", "Percentage"],
                    ["FIXED_AMOUNT", "Fixed Amount"],
                  ]}
                />
              )}
            </div>
            {promotionType !== "FREE_SHIPPING" && (
              <Controller
                name="discountValue"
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
                      value={field.value ?? ""}
                      aria-invalid={fieldState.invalid}
                      onBlur={field.onBlur}
                      onChange={(event) =>
                        field.onChange(
                          event.target.value === ""
                            ? undefined
                            : Number(event.target.value)
                        )
                      }
                    />
                    <FieldDescription>
                      {discountType === "PERCENTAGE"
                        ? "Enter a whole percent, such as 20."
                        : "Enter a dollar amount, such as 15."}
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            )}
            <div className="grid gap-4 sm:grid-cols-3">
              <NumberInputField
                control={form.control}
                name="minPurchase"
                label="Min Purchase"
                step="0.01"
              />
              <NumberInputField
                control={form.control}
                name="maxDiscount"
                label="Max Discount"
                step="0.01"
              />
              <NumberInputField
                control={form.control}
                name="usageLimit"
                label="Usage Limit"
                step="1"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <DateInputField
                control={form.control}
                name="validFrom"
                label="Valid From"
              />
              <DateInputField
                control={form.control}
                name="validUntil"
                label="Valid Until"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <BooleanField
                control={form.control}
                name="isActive"
                label="Active"
                description="Active promotions can apply on the storefront."
              />
              <BooleanField
                control={form.control}
                name="excludeSaleItems"
                label="Exclude Sale Items"
                description="Skip products that are already discounted."
              />
            </div>
            <BooleanField
              control={form.control}
              name="applyToAllProducts"
              label="Apply To All Products"
              description="Use this for storewide product or shipping campaigns."
            />
            {!applyToAllProducts && (
              <div className="grid gap-4 lg:grid-cols-2">
                <ScopePicker
                  control={form.control}
                  name="categoryIds"
                  label="Categories"
                  options={options.categories}
                />
                <ScopePicker
                  control={form.control}
                  name="brandIds"
                  label="Brands"
                  options={options.brands}
                />
                <ScopePicker
                  control={form.control}
                  name="productIds"
                  label="Products"
                  options={options.products}
                />
                <ScopePicker
                  control={form.control}
                  name="collectionIds"
                  label="Collections"
                  options={options.collections}
                />
              </div>
            )}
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
              {promotion ? "Save Promotion" : "Create Promotion"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface SelectFieldProps {
  control: Control<PromotionFormInput>;
  name: "type" | "discountType";
  label: string;
  options: Array<[string, string]>;
}

function SelectField({ control, name, label, options }: SelectFieldProps) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <select
            id={field.name}
            value={field.value ?? ""}
            aria-invalid={fieldState.invalid}
            className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            onBlur={field.onBlur}
            onChange={field.onChange}
          >
            {options.map(([value, optionLabel]) => (
              <option key={value} value={value}>
                {optionLabel}
              </option>
            ))}
          </select>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

interface NumberInputFieldProps {
  control: Control<PromotionFormInput>;
  name: "minPurchase" | "maxDiscount" | "usageLimit";
  label: string;
  step: string;
}

function NumberInputField({
  control,
  name,
  label,
  step,
}: NumberInputFieldProps) {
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
            step={step}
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

interface DateInputFieldProps {
  control: Control<PromotionFormInput>;
  name: "validFrom" | "validUntil";
  label: string;
}

function DateInputField({ control, name, label }: DateInputFieldProps) {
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
            value={field.value}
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

interface BooleanFieldProps {
  control: Control<PromotionFormInput>;
  name: "isActive" | "applyToAllProducts" | "excludeSaleItems";
  label: string;
  description: string;
}

function BooleanField({
  control,
  name,
  label,
  description,
}: BooleanFieldProps) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field orientation="horizontal" data-invalid={fieldState.invalid}>
          <input
            id={field.name}
            type="checkbox"
            checked={field.value}
            aria-invalid={fieldState.invalid}
            className="size-4 rounded border-input accent-primary"
            onBlur={field.onBlur}
            onChange={(event) => field.onChange(event.target.checked)}
          />
          <div className="flex flex-col gap-1">
            <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
            <FieldDescription>{description}</FieldDescription>
          </div>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

interface ScopePickerProps {
  control: Control<PromotionFormInput>;
  name: ScopeFieldName;
  label: string;
  options: Array<DiscountOption | ProductDiscountOption>;
}

function ScopePicker({ control, name, label, options }: ScopePickerProps) {
  const [search, setSearch] = useState("");
  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return options;

    return options.filter((option) =>
      getScopeOptionText(option).toLowerCase().includes(query)
    );
  }, [options, search]);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <div className="flex flex-col gap-1">
            <FieldLabel>{label}</FieldLabel>
            <FieldDescription>
              {field.value.length.toLocaleString("en-US")} selected
            </FieldDescription>
          </div>
          <Input
            value={search}
            placeholder={`Search ${label.toLowerCase()}...`}
            aria-label={`Search ${label.toLowerCase()}`}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="max-h-56 overflow-y-auto rounded-3xl border border-border">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-start gap-3 border-b border-border p-3 last:border-b-0 hover:bg-muted/50"
                >
                  <input
                    type="checkbox"
                    checked={field.value.includes(option.id)}
                    className="mt-0.5 size-4 rounded border-input accent-primary"
                    onChange={(event) => {
                      const nextValue = event.target.checked
                        ? [...field.value, option.id]
                        : field.value.filter((id) => id !== option.id);
                      field.onChange(nextValue);
                    }}
                  />
                  <span className="min-w-0 text-sm">
                    <span className="block truncate font-medium">
                      {option.name}
                    </span>
                    {"brandName" in option && (
                      <span className="block truncate text-xs text-muted-foreground">
                        {option.brandName} / {option.categoryName}
                      </span>
                    )}
                  </span>
                </label>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No options found.
              </p>
            )}
          </div>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

function getScopeOptionText(
  option: DiscountOption | ProductDiscountOption
): string {
  return "brandName" in option
    ? `${option.name} ${option.brandName} ${option.categoryName}`
    : option.name;
}
