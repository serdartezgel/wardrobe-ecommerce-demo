import type { Metadata } from "next";

import { AccountTabs } from "@/components/shop/account/account-tabs";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { noIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  title: "Account",
  robots: noIndexMetadata,
};

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAuth();
  requireRole(session, "customer");

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-semibold">Account</h1>
        <p className="text-sm text-muted-foreground">
          Manage your profile, orders, addresses, wishlist, and reviews.
        </p>
      </div>
      <AccountTabs>{children}</AccountTabs>
    </section>
  );
}
