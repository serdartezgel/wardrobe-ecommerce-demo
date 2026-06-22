import Link from "next/link";

import { MediaFrame } from "@/components/shop/home/media-frame";
import { HomeSectionHeader } from "@/components/shop/home/home-section-header";
import type { HomeCategory } from "@/lib/db/queries/home.queries";

type PopularCategoriesProps = {
  categories: HomeCategory[];
};

export function PopularCategories({ categories }: PopularCategoriesProps) {
  return (
    <section className="flex flex-col gap-4">
      <HomeSectionHeader
        eyebrow="Shop by category"
        title="Popular Categories"
        description="Start with the top-level edits and move into the pieces that fit your day."
      />
      {categories.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/${category.slug}`}
              className="group flex flex-col gap-3"
            >
              <MediaFrame
                src={category.imageUrl}
                alt={category.name}
                label={category.name}
              />
              <div>
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {category.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {category.productCount.toLocaleString("en-US")} products
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No categories are ready yet.
        </p>
      )}
    </section>
  );
}
