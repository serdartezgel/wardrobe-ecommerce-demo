import type { Metadata } from "next";

import { AccountWishlistGrid } from "@/components/shop/account/account-wishlist-grid";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getCustomerWishlist } from "@/lib/db/queries/account.queries";

export const metadata: Metadata = {
  title: "Wishlist",
};

export default async function AccountWishlistPage() {
  const session = await requireAuth();
  requireRole(session, "customer");

  const items = await getCustomerWishlist(session.user.id);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Wishlist</h1>
        <p className="text-sm text-muted-foreground">
          Wishlist items are product-level. Open a product to choose size and
          color before adding it to your cart.
        </p>
      </div>
      <AccountWishlistGrid items={items} />
    </main>
  );
}
