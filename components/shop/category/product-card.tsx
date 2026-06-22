import Link from "next/link";

import { MediaFrame } from "@/components/shop/home/media-frame";
import { Badge } from "@/components/ui/badge";
import type { PublicProduct } from "@/lib/db/queries/product.queries";
import { formatCents } from "@/lib/utils/format";

type ProductCardProps = {
  product: PublicProduct;
  priority?: boolean;
};

export function ProductCard({ product, priority }: ProductCardProps) {
  return (
    <Link
      href={`/${product.categorySlug}/${product.slug}`}
      className="group flex min-w-0 flex-col gap-3"
    >
      <MediaFrame
        src={product.imageUrl}
        alt={product.name}
        label={product.brandName}
        priority={priority}
      />
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-xs font-medium uppercase text-muted-foreground">
            {product.brandName}
          </p>
          <StockBadge product={product} />
        </div>
        <h2 className="line-clamp-2 font-heading text-base font-semibold text-foreground">
          {product.name}
        </h2>
        <p className="text-sm font-medium text-foreground">
          {formatPriceRange(product)}
        </p>
      </div>
    </Link>
  );
}

function StockBadge({ product }: { product: PublicProduct }) {
  if (product.totalStock === 0) {
    return (
      <Badge
        variant="outline"
        className="border-transparent bg-stock-out-subtle text-stock-out"
      >
        Out
      </Badge>
    );
  }

  if (product.lowStockCount > 0 || product.outOfStockCount > 0) {
    return (
      <Badge
        variant="outline"
        className="border-transparent bg-stock-low-subtle text-stock-low"
      >
        Low
      </Badge>
    );
  }

  return null;
}

function formatPriceRange(product: PublicProduct): string {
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
