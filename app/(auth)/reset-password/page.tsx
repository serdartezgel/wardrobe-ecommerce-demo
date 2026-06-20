import Link from "next/link";
import type { Metadata } from "next";

import { AuthCard } from "@/components/shop/auth/auth-card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Reset password",
  robots: {
    index: false,
    follow: false,
  },
};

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
  const hasValidToken = Boolean(token) && !error;

  return (
    <AuthCard
      title="Reset password"
      description={
        hasValidToken
          ? "This reset link is valid. The password reset form is coming in a later feature."
          : "This reset link is missing or expired."
      }
    >
      <div className="flex flex-col gap-6 text-center">
        <p className="text-sm text-muted-foreground">
          {hasValidToken
            ? "Feature 06 only wires the reset email and token handoff. The final password update form will be added when password management is in scope."
            : "Request a fresh password reset link and use it within 1 hour."}
        </p>
        <Button asChild className="cursor-pointer">
          <Link href={hasValidToken ? "/sign-in" : "/forgot-password"}>
            {hasValidToken ? "Back to sign in" : "Request another link"}
          </Link>
        </Button>
      </div>
    </AuthCard>
  );
}
