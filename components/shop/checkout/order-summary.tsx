import { Separator } from "@/components/ui/separator";
import type { CartView } from "@/lib/db/queries/cart.queries";
import type { ShippingTierInput } from "@/lib/validations/settings.validation";
import { formatCents } from "@/lib/utils/format";

interface OrderSummaryProps {
  cart: CartView;
  shippingTier: ShippingTierInput | null;
  taxRateBps: number;
}

export function OrderSummary({
  cart,
  shippingTier,
  taxRateBps,
}: OrderSummaryProps) {
  const freeOverCents = shippingTier?.freeOverCents ?? null;
  const shippingCents =
    shippingTier &&
    (freeOverCents === null || cart.subtotalCents < freeOverCents)
      ? shippingTier.feeCents
      : 0;
  const taxCents = Math.round((cart.subtotalCents * taxRateBps) / 10000);
  const totalCents = cart.subtotalCents + shippingCents + taxCents;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        {cart.items.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="line-clamp-1 font-heading text-sm font-semibold text-foreground">
                {item.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {item.variantLabel} x {item.quantity}
              </p>
            </div>
            <p className="shrink-0 text-sm font-medium text-foreground">
              {formatCents(item.priceCents * item.quantity)}
            </p>
          </div>
        ))}
      </div>
      <Separator />
      <div className="flex flex-col gap-2 text-sm">
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-medium text-foreground">
            {formatCents(cart.subtotalCents)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">Shipping</span>
          <span className="font-medium text-foreground">
            {shippingTier ? formatCents(shippingCents) : "Select shipping"}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">Tax</span>
          <span className="font-medium text-foreground">
            {formatCents(taxCents)}
          </span>
        </div>
      </div>
      <Separator />
      <div className="flex items-center justify-between gap-4">
        <span className="font-heading text-lg font-semibold text-foreground">
          Total
        </span>
        <span className="text-lg font-semibold text-foreground">
          {formatCents(totalCents)}
        </span>
      </div>
    </div>
  );
}
