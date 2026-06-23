"use client";

import { useEffect, useRef, useTransition } from "react";
import { toast } from "sonner";

import { mergeGuestCart } from "@/lib/db/actions/cart.action";
import type { CartView } from "@/lib/db/queries/cart.queries";
import { useCartActions, useCartItems } from "@/lib/stores/cart-store";

type CartInitializerProps = {
  enabled: boolean;
  onCartMerged: (cart: CartView) => void;
};

export function CartInitializer({
  enabled,
  onCartMerged,
}: CartInitializerProps) {
  const items = useCartItems();
  const { clearCart } = useCartActions();
  const hasMergedRef = useRef(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (!enabled || hasMergedRef.current || items.length === 0) return;

    hasMergedRef.current = true;
    startTransition(async () => {
      const result = await mergeGuestCart({
        items: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      });

      if (!result.success) {
        toast.error(result.error.message);
        hasMergedRef.current = false;
        return;
      }

      clearCart();
      onCartMerged(result.data);
      toast.success("Cart saved to your account.");
    });
  }, [clearCart, enabled, items, onCartMerged]);

  return null;
}
