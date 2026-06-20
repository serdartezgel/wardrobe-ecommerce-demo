import type { Metadata } from "next";

import { AuthCard } from "@/components/shop/auth/auth-card";
import { SignUpForm } from "@/components/shop/auth/sign-up-form";
import { normalizeCallbackUrl } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Create account",
  robots: {
    index: false,
    follow: false,
  },
};

type SignUpPageProps = {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
};

export default async function SignUpPage({
  searchParams,
}: SignUpPageProps) {
  const { callbackUrl } = await searchParams;

  return (
    <AuthCard
      title="Create account"
      description="Join Wardrobe to save orders, addresses, and favorite products."
    >
      <SignUpForm callbackUrl={normalizeCallbackUrl(callbackUrl)} />
    </AuthCard>
  );
}
