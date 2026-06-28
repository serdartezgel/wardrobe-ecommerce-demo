const FALLBACK_APP_URL = "http://localhost:3000";

export function getBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? FALLBACK_APP_URL).replace(
    /\/+$/,
    ""
  );
}

export function buildAbsoluteUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getBaseUrl()}${normalizedPath}`;
}
