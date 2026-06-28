import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarIcon, MailIcon } from "lucide-react";

import { AccountProfileForm } from "@/components/shop/account/account-profile-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getCustomerProfile } from "@/lib/db/queries/account.queries";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Profile",
};

export default async function AccountProfilePage() {
  const session = await requireAuth();
  requireRole(session, "customer");

  const profile = await getCustomerProfile(session.user.id);

  if (!profile) notFound();

  return (
    <main className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <AccountProfileForm profile={profile} />

      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Account Summary</CardTitle>
          <CardDescription>Your current customer account details.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-sm">
          <div className="flex min-w-0 items-center gap-2">
            <MailIcon data-icon="inline-start" />
            <span className="truncate">{profile.email}</span>
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <CalendarIcon data-icon="inline-start" />
            <span>Joined {formatDate(profile.createdAt)}</span>
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <CalendarIcon data-icon="inline-start" />
            <span>Updated {formatDate(profile.updatedAt)}</span>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
