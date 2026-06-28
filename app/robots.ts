import type { MetadataRoute } from "next";

import { buildAbsoluteUrl } from "@/lib/seo/url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/account",
        "/dashboard",
        "/sign-in",
        "/sign-up",
        "/forgot-password",
        "/reset-password",
        "/auth",
        "/api",
      ],
    },
    sitemap: buildAbsoluteUrl("/sitemap.xml"),
  };
}
