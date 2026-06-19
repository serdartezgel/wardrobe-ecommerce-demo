export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function buildCompoundCategorySlug(parts: string[]): string {
  return parts.map(slugify).filter(Boolean).join("-");
}

export function getCategorySlugParts(slug: string): string[] {
  return slug.split("-").filter(Boolean);
}
