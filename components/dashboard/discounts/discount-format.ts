import type {
  DiscountTypeValue,
  PromotionTypeValue,
} from "@/lib/db/queries/discount.queries";
import { formatCents } from "@/lib/utils/format";

export function formatDiscountValue(
  type: DiscountTypeValue | null,
  valueCents: number | null
): string {
  if (!type || valueCents === null) return "None";
  return type === "PERCENTAGE"
    ? `${valueCents}%`
    : formatCents(valueCents);
}

export function formatMoneyInput(cents: number | null): number | undefined {
  return cents === null ? undefined : cents / 100;
}

export function formatDiscountInput(
  type: DiscountTypeValue | null,
  valueCents: number | null
): number | undefined {
  if (!type || valueCents === null) return undefined;
  return type === "PERCENTAGE" ? valueCents : valueCents / 100;
}

export function formatUsage(usageCount: number, usageLimit: number | null): string {
  return usageLimit === null
    ? `${usageCount.toLocaleString("en-US")} / Unlimited`
    : `${usageCount.toLocaleString("en-US")} / ${usageLimit.toLocaleString(
        "en-US"
      )}`;
}

export function formatTypeLabel(
  type: DiscountTypeValue | PromotionTypeValue
): string {
  return type
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function toDateTimeLocalInput(date: Date | string): string {
  const value = new Date(date);
  const offset = value.getTimezoneOffset();
  const local = new Date(value.getTime() - offset * 60_000);

  return local.toISOString().slice(0, 16);
}
