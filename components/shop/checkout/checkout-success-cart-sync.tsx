"use client";

import { useEffect } from "react";

import type { CartView } from "@/lib/db/queries/cart.queries";

interface CheckoutSuccessCartSyncProps {
  cart: CartView;
}

export function CheckoutSuccessCartSync({
  cart,
}: CheckoutSuccessCartSyncProps) {
  useEffect(() => {
    function syncCart(): void {
      window.dispatchEvent(
        new CustomEvent("wardrobe-cart:updated", { detail: cart })
      );
    }

    syncCart();

    const timers = [0, 100, 500].map((delay) =>
      window.setTimeout(syncCart, delay)
    );

    return () => {
      for (const timer of timers) {
        window.clearTimeout(timer);
      }
    };
  }, [cart]);

  return null;
}
