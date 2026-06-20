import type { Metadata } from "next";

import { AuthCard } from "@/components/shop/auth/auth-card";
import { SignInForm } from "@/components/shop/auth/sign-in-form";
import { normalizeCallbackUrl } from "@/lib/auth/redirect";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";

export const metadata: Metadata = {
  title: "Sign in",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

type SignInPageProps = {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
};

export default async function SignInPage({
  searchParams,
}: SignInPageProps) {
  const { callbackUrl } = await searchParams;
  const branding = await getStoreBranding();

  return (
    <AuthCard
      storeName={branding.name}
      title="Sign in"
      description="Access your account, orders, wishlist, and dashboard tools."
    >
      <SignInForm
        callbackUrl={normalizeCallbackUrl(callbackUrl)}
        storeName={branding.name}
      />
    </AuthCard>
  );
}
