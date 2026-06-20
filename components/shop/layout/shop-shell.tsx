"use client";

import { useState } from "react";

import { CartPanel } from "@/components/shop/layout/cart-panel";
import { Footer } from "@/components/shop/layout/footer";
import { Navbar } from "@/components/shop/layout/navbar";
import type {
  ShopBranding,
  ShopCategory,
  ShopUser,
} from "@/components/shop/layout/types";

type ShopShellProps = {
  branding: ShopBranding;
  categories: ShopCategory[];
  user: ShopUser;
  children: React.ReactNode;
};

export function ShopShell({
  branding,
  categories,
  user,
  children,
}: ShopShellProps) {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <Navbar
        branding={branding}
        categories={categories}
        user={user}
        isCartOpen={isCartOpen}
        onCartOpenChange={setIsCartOpen}
      />
      <div className="relative flex flex-1 flex-col">
        <CartPanel
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
        />
        <main className="mx-auto w-full max-w-screen-2xl flex-1 px-4 py-6 md:px-6 lg:px-8">
          {children}
        </main>
      </div>
      <Footer branding={branding} />
    </div>
  );
}
