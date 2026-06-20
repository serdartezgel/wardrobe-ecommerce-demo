import { redirect } from "next/navigation";

import {
  getPostAuthRedirect,
  getRoleFromUnknown,
  normalizeCallbackUrl,
} from "@/lib/auth/redirect";
import { getSession } from "@/lib/auth/auth";

type AuthCallbackPageProps = {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
};

export default async function AuthCallbackPage({
  searchParams,
}: AuthCallbackPageProps) {
  const { callbackUrl } = await searchParams;
  const session = await getSession();

  if (!session) {
    const url = new URL("/sign-in", "http://localhost");
    url.searchParams.set("callbackUrl", normalizeCallbackUrl(callbackUrl));
    redirect(url.pathname + url.search);
  }

  redirect(
    getPostAuthRedirect(
      getRoleFromUnknown(session.user),
      normalizeCallbackUrl(callbackUrl)
    )
  );
}
