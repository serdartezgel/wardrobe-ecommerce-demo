import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarIcon, MailIcon, ShieldIcon } from "lucide-react";

import { PasswordForm } from "@/components/dashboard/profile/password-form";
import { ProfileForm } from "@/components/dashboard/profile/profile-form";
import { StaffRoleBadge } from "@/components/dashboard/management/staff-role-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getDashboardProfile } from "@/lib/db/queries/profile.queries";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Profile",
};

export default async function DashboardProfilePage() {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const profile = await getDashboardProfile(session.user.id);

  if (!profile) notFound();

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Profile</h1>
        <p className="text-sm text-muted-foreground">
          Manage your dashboard identity and password.
        </p>
      </div>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-4">
          <ProfileForm profile={profile} />
          <PasswordForm />
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Account Summary</CardTitle>
            <CardDescription>
              Current access details for this dashboard account.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                <ShieldIcon data-icon="inline-start" />
                Role
              </span>
              <StaffRoleBadge role={profile.role} />
            </div>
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
      </section>
    </main>
  );
}
