import type { Metadata } from "next";

import { AuthCard } from "@/components/shop/auth/auth-card";
import { SignUpForm } from "@/components/shop/auth/sign-up-form";
import { normalizeCallbackUrl } from "@/lib/auth/redirect";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";

export const metadata: Metadata = {
  title: "Create account",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

type SignUpPageProps = {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
};

export default async function SignUpPage({
  searchParams,
}: SignUpPageProps) {
  const { callbackUrl } = await searchParams;
  const branding = await getStoreBranding();

  return (
    <AuthCard
      storeName={branding.name}
      title="Create account"
      description={`Join ${branding.name} to save orders, addresses, and favorite products.`}
    >
      <SignUpForm callbackUrl={normalizeCallbackUrl(callbackUrl)} />
    </AuthCard>
  );
}
