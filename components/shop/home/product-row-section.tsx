import { HomeProductCard } from "@/components/shop/home/home-product-card";
import { HomeSectionHeader } from "@/components/shop/home/home-section-header";
import type { HomeProduct } from "@/lib/db/queries/home.queries";

type ProductRowSectionProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  products: HomeProduct[];
  emptyMessage: string;
  href?: string;
  actionLabel?: string;
  badgeKind?: "sold" | "featured";
};

export function ProductRowSection({
  eyebrow,
  title,
  description,
  products,
  emptyMessage,
  href,
  actionLabel,
  badgeKind,
}: ProductRowSectionProps) {
  return (
    <section className="flex flex-col gap-4">
      <HomeSectionHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        href={href}
        actionLabel={actionLabel}
      />
      {products.length > 0 ? (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {products.map((product, index) => (
            <HomeProductCard
              key={product.id}
              product={product}
              priority={index < 2}
              badge={getBadge(product, badgeKind)}
            />
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      )}
    </section>
  );
}

function getBadge(
  product: HomeProduct,
  badgeKind: ProductRowSectionProps["badgeKind"]
): string | undefined {
  if (badgeKind === "sold" && product.soldQuantity > 0) {
    return `${product.soldQuantity.toLocaleString("en-US")} sold`;
  }

  if (badgeKind === "featured") return "Featured";

  return undefined;
}
