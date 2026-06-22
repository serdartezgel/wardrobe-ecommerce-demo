import type { Metadata } from "next";

import { BecomeMemberCta } from "@/components/shop/home/become-member-cta";
import { DealBanner } from "@/components/shop/home/deal-banner";
import { FeaturedCollectionsCarousel } from "@/components/shop/home/featured-collections-carousel";
import { MobileHomeSearch } from "@/components/shop/home/mobile-home-search";
import { NewArrivals } from "@/components/shop/home/new-arrivals";
import { PopularCategories } from "@/components/shop/home/popular-categories";
import { ProductRowSection } from "@/components/shop/home/product-row-section";
import { VideoSection } from "@/components/shop/home/video-section";
import { getSession } from "@/lib/auth/auth";
import { getHomepageData } from "@/lib/db/queries/home.queries";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";

export async function generateMetadata(): Promise<Metadata> {
  const branding = await getStoreBranding();
  const title = `${branding.name} | Multi-brand essentials`;
  const description = `Shop ${branding.name} for curated multi-brand essentials, current deals, featured collections, and new arrivals.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description:
        "Curated multi-brand essentials, current deals, featured collections, and new arrivals.",
      type: "website",
    },
  };
}

export default async function HomePage() {
  const [data, session, branding] = await Promise.all([
    getHomepageData(),
    getSession(),
    getStoreBranding(),
  ]);

  return (
    <main className="flex flex-col gap-10">
      <MobileHomeSearch />
      <DealBanner deal={data.deal} storeName={branding.name} />
      <ProductRowSection
        eyebrow="Trending now"
        title="Trending Products"
        description="Top-selling products from recent confirmed orders."
        products={data.trendingProducts}
        emptyMessage="No trending products are ready yet."
        href="/search"
        actionLabel="Browse all"
        badgeKind="sold"
      />
      <PopularCategories categories={data.popularCategories} />
      <FeaturedCollectionsCarousel collections={data.featuredCollections} />
      <ProductRowSection
        eyebrow="Featured"
        title="Featured Products"
        description="Catalog highlights selected for the storefront."
        products={data.featuredProducts}
        emptyMessage="No featured products are ready yet."
        href="/search"
        actionLabel="View products"
        badgeKind="featured"
      />
      <VideoSection />
      <NewArrivals products={data.newArrivals} />
      <BecomeMemberCta isAuthenticated={Boolean(session)} />
    </main>
  );
}
