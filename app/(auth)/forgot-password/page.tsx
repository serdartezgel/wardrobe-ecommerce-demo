import type { Metadata } from "next";

import { AuthCard } from "@/components/shop/auth/auth-card";
import { ForgotPasswordForm } from "@/components/shop/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot password",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot password"
      description="Enter your email and we will send a secure reset link."
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
