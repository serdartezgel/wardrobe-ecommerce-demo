"use client";

import { useCallback, useEffect, useState } from "react";

import { CartInitializer } from "@/components/shop/cart/cart-initializer";
import { CartPanel } from "@/components/shop/layout/cart-panel";
import { Footer } from "@/components/shop/layout/footer";
import { Navbar } from "@/components/shop/layout/navbar";
import type {
  ShopBranding,
  ShopCategory,
  ShopUser,
} from "@/components/shop/layout/types";
import type { CartView } from "@/lib/db/queries/cart.queries";

type ShopShellProps = {
  branding: ShopBranding;
  cart: CartView | null;
  categories: ShopCategory[];
  user: ShopUser;
  children: React.ReactNode;
};

export function ShopShell({
  branding,
  cart,
  categories,
  user,
  children,
}: ShopShellProps) {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartOverride, setCartOverride] = useState<CartView | null>(null);
  const customerCart = cartOverride ?? cart;
  const handleCustomerCartChange = useCallback((nextCart: CartView) => {
    setCartOverride(nextCart);
  }, []);

  useEffect(() => {
    function isCartView(value: unknown): value is CartView {
      return (
        typeof value === "object" &&
        value !== null &&
        "itemCount" in value &&
        "subtotalCents" in value &&
        typeof value.itemCount === "number" &&
        typeof value.subtotalCents === "number"
      );
    }

    function handleCartUpdated(event: Event): void {
      if (!(event instanceof CustomEvent)) return;

      const detail = event.detail;
      if (!isCartView(detail)) return;

      setCartOverride(detail);
    }

    function handleCartOpen(): void {
      setIsCartOpen(true);
    }

    window.addEventListener("wardrobe-cart:updated", handleCartUpdated);
    window.addEventListener("wardrobe-cart:open", handleCartOpen);

    return () => {
      window.removeEventListener("wardrobe-cart:updated", handleCartUpdated);
      window.removeEventListener("wardrobe-cart:open", handleCartOpen);
    };
  }, []);

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <CartInitializer
        enabled={user?.role === "customer"}
        onCartMerged={handleCustomerCartChange}
      />
      <Navbar
        branding={branding}
        cartItemCount={customerCart?.itemCount}
        categories={categories}
        user={user}
        isCartOpen={isCartOpen}
        onCartOpenChange={setIsCartOpen}
      />
      <div className="relative flex flex-1 flex-col">
        <CartPanel
          customerCart={customerCart}
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          onCustomerCartChange={handleCustomerCartChange}
          user={user}
        />
        <main className="mx-auto w-full max-w-screen-2xl flex-1 px-4 py-6 md:px-6 lg:px-8">
          {children}
        </main>
      </div>
      <Footer branding={branding} />
    </div>
  );
}
