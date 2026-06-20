export type AuthRedirectRole = "admin" | "staff" | "customer";

export function normalizeCallbackUrl(callbackUrl?: string | null): string {
  if (!callbackUrl?.startsWith("/")) return "/";
  if (callbackUrl.startsWith("//")) return "/";
  return callbackUrl;
}

export function getPostAuthRedirect(
  role: AuthRedirectRole | null,
  callbackUrl?: string | null
): string {
  if (role === "admin" || role === "staff") return "/dashboard";
  return normalizeCallbackUrl(callbackUrl);
}

export function getRoleFromUnknown(value: unknown): AuthRedirectRole | null {
  if (!value || typeof value !== "object" || !("role" in value)) return null;

  const role = value.role;
  if (role === "admin" || role === "staff" || role === "customer") {
    return role;
  }

  return null;
}
