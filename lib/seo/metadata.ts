import type { Metadata } from "next";

type CategoryMetadataInput = {
  name: string;
  slug: string;
  productCount?: number;
};

type CollectionMetadataInput = {
  name: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  productCount?: number;
};

type ProductMetadataInput = {
  name: string;
  description: string;
  categorySlug: string;
  slug: string;
  images: {
    url: string;
  }[];
};

type MetadataBrandingInput = {
  name: string;
};

export const noIndexMetadata: Metadata["robots"] = {
  index: false,
  follow: false,
};

export function buildProductMetadata(
  product: ProductMetadataInput,
  branding: MetadataBrandingInput
): Metadata {
  const title = product.name;
  const description = product.description;
  const image = product.images[0]?.url;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: branding.name,
      type: "website",
      ...(image && { images: [{ url: image, alt: product.name }] }),
    },
    alternates: {
      canonical: `/${product.categorySlug}/${product.slug}`,
    },
  };
}

export function buildCategoryMetadata(
  category: CategoryMetadataInput,
  branding: MetadataBrandingInput
): Metadata {
  const title = category.name;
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
      siteName: branding.name,
      type: "website",
    },
    alternates: {
      canonical: `/${category.slug}`,
    },
  };
}

export function buildCollectionMetadata(
  collection: CollectionMetadataInput,
  branding: MetadataBrandingInput
): Metadata {
  const title = collection.name;
  const description =
    collection.description ??
    (collection.productCount === undefined
      ? `Shop the ${collection.name} collection at ${branding.name}.`
      : `Shop ${collection.productCount.toLocaleString("en-US")} products in the ${collection.name} collection at ${branding.name}.`);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: branding.name,
      type: "website",
      ...(collection.coverImageUrl && {
        images: [{ url: collection.coverImageUrl, alt: collection.name }],
      }),
    },
    alternates: {
      canonical: `/collections/${collection.slug}`,
    },
  };
}
