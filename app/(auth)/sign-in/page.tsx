import type { Metadata } from "next";

import { AuthCard } from "@/components/shop/auth/auth-card";
import { SignInForm } from "@/components/shop/auth/sign-in-form";
import { normalizeCallbackUrl } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Sign in",
  robots: {
    index: false,
    follow: false,
  },
};

type SignInPageProps = {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
};

export default async function SignInPage({
  searchParams,
}: SignInPageProps) {
  const { callbackUrl } = await searchParams;

  return (
    <AuthCard
      title="Sign in"
      description="Access your account, orders, wishlist, and dashboard tools."
    >
      <SignInForm callbackUrl={normalizeCallbackUrl(callbackUrl)} />
    </AuthCard>
  );
}
