import type { Metadata } from "next";

import { AuthCard } from "@/components/shop/auth/auth-card";
import { ForgotPasswordForm } from "@/components/shop/auth/forgot-password-form";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";

export const metadata: Metadata = {
  title: "Forgot password",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function ForgotPasswordPage() {
  const branding = await getStoreBranding();

  return (
    <AuthCard
      storeName={branding.name}
      title="Forgot password"
      description="Enter your email and we will send a secure reset link."
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
