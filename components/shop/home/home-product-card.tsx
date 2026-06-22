import Link from "next/link";

import { MediaFrame } from "@/components/shop/home/media-frame";
import { Badge } from "@/components/ui/badge";
import type { HomeProduct } from "@/lib/db/queries/home.queries";
import { formatCents } from "@/lib/utils/format";

type HomeProductCardProps = {
  product: HomeProduct;
  badge?: string;
  priority?: boolean;
};

export function HomeProductCard({
  product,
  badge,
  priority,
}: HomeProductCardProps) {
  return (
    <Link
      href={`/${product.categorySlug}/${product.slug}`}
      className="group flex min-w-44 flex-col gap-3 sm:min-w-56"
    >
      <MediaFrame
        src={product.imageUrl}
        alt={product.name}
        label={product.brandName}
        priority={priority}
      />
      <div className="flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            {product.brandName}
          </p>
          {badge && <Badge variant="secondary">{badge}</Badge>}
        </div>
        <h3 className="line-clamp-2 font-heading text-base font-semibold text-foreground">
          {product.name}
        </h3>
        <p className="text-sm font-medium text-foreground">
          {formatPriceRange(product)}
        </p>
      </div>
    </Link>
  );
}

function formatPriceRange(product: HomeProduct): string {
  if (product.minPriceCents === null) return "No price";
  if (
    product.maxPriceCents === null ||
    product.minPriceCents === product.maxPriceCents
  ) {
    return formatCents(product.minPriceCents);
  }

  return `${formatCents(product.minPriceCents)} - ${formatCents(
    product.maxPriceCents
  )}`;
}
