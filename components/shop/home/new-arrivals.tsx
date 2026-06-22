import { HomeProductCard } from "@/components/shop/home/home-product-card";
import { HomeSectionHeader } from "@/components/shop/home/home-section-header";
import type { HomeProduct } from "@/lib/db/queries/home.queries";

type NewArrivalsProps = {
  products: HomeProduct[];
};

export function NewArrivals({ products }: NewArrivalsProps) {
  return (
    <section className="flex flex-col gap-4">
      <HomeSectionHeader
        eyebrow="Just added"
        title="New Arrivals"
        description="The newest published products in the storefront catalog."
      />
      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product, index) => (
            <HomeProductCard
              key={product.id}
              product={product}
              priority={index < 2}
            />
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No new arrivals are ready yet.
        </p>
      )}
    </section>
  );
}
