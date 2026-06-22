import type { Metadata } from "next";

export function buildProductMetadata(): Metadata {
  return {};
}

type CategoryMetadataInput = {
  name: string;
  slug: string;
  productCount?: number;
};

type MetadataBrandingInput = {
  name: string;
};

export function buildCategoryMetadata(
  category: CategoryMetadataInput,
  branding: MetadataBrandingInput
): Metadata {
  const title = `${category.name} | ${branding.name}`;
  const description =
    category.productCount === undefined
      ? `Shop ${category.name} products at ${branding.name}.`
      : `Shop ${category.productCount.toLocaleString("en-US")} ${category.name} products at ${branding.name}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    alternates: {
      canonical: `/${category.slug}`,
    },
  };
}

export function buildCollectionMetadata(): Metadata {
  return {};
}
