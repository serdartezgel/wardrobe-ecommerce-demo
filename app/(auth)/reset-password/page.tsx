import Link from "next/link";
import type { Metadata } from "next";

import { AuthCard } from "@/components/shop/auth/auth-card";
import { ResetPasswordForm } from "@/components/shop/auth/reset-password-form";
import { Button } from "@/components/ui/button";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";

export const metadata: Metadata = {
  title: "Reset password",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

type ResetPasswordPageProps = {
  searchParams: Promise<{
    token?: string;
    error?: string;
  }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { token, error } = await searchParams;
  const branding = await getStoreBranding();
  const hasValidToken = Boolean(token) && !error;

  return (
    <AuthCard
      storeName={branding.name}
      title="Reset password"
      description={
        hasValidToken
          ? "Choose a new password for your account."
          : "This reset link is missing or expired."
      }
    >
      {hasValidToken ? (
        <ResetPasswordForm token={token!} />
      ) : (
        <div className="flex flex-col gap-6 text-center">
          <p className="text-sm text-muted-foreground">
            Request a fresh password reset link and use it within 1 hour.
          </p>
          <Button asChild className="cursor-pointer">
            <Link href="/forgot-password">Request another link</Link>
          </Button>
        </div>
      )}
    </AuthCard>
  );
}
