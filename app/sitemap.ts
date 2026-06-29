import type { MetadataRoute } from "next";

import { getSitemapEntries } from "@/lib/db/queries/seo.queries";
import { buildAbsoluteUrl } from "@/lib/seo/url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await getSitemapEntries();
  const now = new Date();

  return [
    {
      url: buildAbsoluteUrl("/"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: buildAbsoluteUrl("/deals"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
    ...entries.categories.map((category) => ({
      url: buildAbsoluteUrl(`/${category.slug}`),
      lastModified: category.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...entries.products.map((product) => ({
      url: buildAbsoluteUrl(`/${product.categorySlug}/${product.slug}`),
      lastModified: product.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...entries.collections.map((collection) => ({
      url: buildAbsoluteUrl(`/collections/${collection.slug}`),
      lastModified: collection.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
