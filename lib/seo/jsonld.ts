import type { PublicProductDetail } from "@/lib/db/queries/product.queries";

type ProductJsonLdBranding = {
  name: string;
};

export function buildProductJsonLd(
  product: PublicProductDetail,
  branding: ProductJsonLdBranding
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: {
      "@type": "Brand",
      name: product.brandName,
    },
    category: product.categoryName,
    image: product.images.map((image) => image.url),
    offers: product.variants.map((variant) => ({
      "@type": "Offer",
      sku: variant.sku,
      price: (variant.priceCents / 100).toFixed(2),
      priceCurrency: "USD",
      availability:
        variant.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: branding.name,
      },
    })),
  };
}

export function stringifyJsonLd(value: Record<string, unknown>): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
