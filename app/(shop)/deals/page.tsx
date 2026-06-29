import type { Metadata } from "next";
import Link from "next/link";

import { DealBanner } from "@/components/shop/home/deal-banner";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { getActiveDeals } from "@/lib/db/queries/deal.queries";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";

export async function generateMetadata(): Promise<Metadata> {
  const branding = await getStoreBranding();
  const title = "Deals";
  const description = `Browse active promotions and coupon deals from ${branding.name}.`;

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
      canonical: "/deals",
    },
  };
}

export default async function DealsPage() {
  const [deals, branding] = await Promise.all([
    getActiveDeals(),
    getStoreBranding(),
  ]);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Deals</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl font-bold text-foreground">
            Deals
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Current promotions and coupon codes that are active across the
            storefront.
          </p>
        </div>
      </div>

      {deals.length > 0 ? (
        <div className="flex flex-col gap-4">
          {deals.map((deal) => (
            <DealBanner
              key={deal.id}
              deal={deal}
              storeName={branding.name}
              actionLabel="Browse products"
              headingLevel="h2"
            />
          ))}
        </div>
      ) : (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No active deals are available right now.
        </p>
      )}
    </main>
  );
}
