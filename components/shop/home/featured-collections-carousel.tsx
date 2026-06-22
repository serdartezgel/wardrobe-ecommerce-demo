import Link from "next/link";

import { MediaFrame } from "@/components/shop/home/media-frame";
import { HomeSectionHeader } from "@/components/shop/home/home-section-header";
import type { HomeCollection } from "@/lib/db/queries/home.queries";
import { truncateText } from "@/lib/utils/format";

type FeaturedCollectionsCarouselProps = {
  collections: HomeCollection[];
};

export function FeaturedCollectionsCarousel({
  collections,
}: FeaturedCollectionsCarouselProps) {
  return (
    <section className="flex flex-col gap-4">
      <HomeSectionHeader
        eyebrow="Curated edits"
        title="Featured Collections"
        description="Ready-made product edits from the catalog team."
      />
      {collections.length > 0 ? (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {collections.map((collection) => (
            <Link
              key={collection.id}
              href={`/collections/${collection.slug}`}
              className="group flex min-w-64 flex-col gap-3 sm:min-w-80"
            >
              <MediaFrame
                src={collection.coverImageUrl}
                alt={collection.name}
                label={collection.name}
              />
              <div className="flex flex-col gap-1">
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {collection.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {collection.productCount.toLocaleString("en-US")} products
                </p>
                {collection.description && (
                  <p className="text-sm leading-6 text-muted-foreground">
                    {truncateText(collection.description, 110)}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No active collections are ready yet.
        </p>
      )}
    </section>
  );
}
