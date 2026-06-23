import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { auth } from "@/lib/auth/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await auth.api.getSession({ headers: request.headers });

  const isAuthPage = ["/sign-in", "/sign-up", "/forgot-password"].includes(
    pathname
  );
  const isDashboard = pathname.startsWith("/dashboard");
  const isAccount = pathname.startsWith("/account");
  const isCheckout = pathname.startsWith("/checkout");
  const isAdminOnly =
    pathname.startsWith("/dashboard/settings") ||
    pathname.startsWith("/dashboard/management");

  if (session && isAuthPage) {
    if (session.user.isSuspended) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    const destination =
      session.user.role === "customer" ? "/" : "/dashboard";
    return NextResponse.redirect(new URL(destination, request.url));
  }

  if (isAccount || isCheckout) {
    if (!session) {
      const url = new URL("/sign-in", request.url);
      url.searchParams.set("callbackUrl", pathname + request.nextUrl.search);
      return NextResponse.redirect(url);
    }

    if (session.user.role !== "customer") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  if (isDashboard) {
    if (!session) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    if (session.user.role === "customer" || session.user.isSuspended) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    if (isAdminOnly && session.user.role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
