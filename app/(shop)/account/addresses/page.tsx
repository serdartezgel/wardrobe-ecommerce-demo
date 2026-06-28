import type { Metadata } from "next";

import { AccountAddressesManager } from "@/components/shop/account/account-addresses-manager";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getCustomerAddresses } from "@/lib/db/queries/account.queries";

export const metadata: Metadata = {
  title: "Addresses",
};

export default async function AccountAddressesPage() {
  const session = await requireAuth();
  requireRole(session, "customer");

  const addresses = await getCustomerAddresses(session.user.id);

  return <AccountAddressesManager addresses={addresses} />;
}
