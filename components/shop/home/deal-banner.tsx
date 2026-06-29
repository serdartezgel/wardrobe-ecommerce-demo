import { ArrowRightIcon, SparklesIcon } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type DealBannerContent = {
  label: string;
  title: string;
  description: string;
  href: string;
  badge: string;
};

type DealBannerProps = {
  deal: DealBannerContent | null;
  storeName: string;
  actionLabel?: string;
  headingLevel?: "h1" | "h2";
};

export function DealBanner({
  deal,
  storeName,
  actionLabel = "Shop Deals",
  headingLevel = "h1",
}: DealBannerProps) {
  const banner = deal ?? {
    label: "Latest Deal",
    title: "Seasonal savings are landing soon.",
    description:
      "Browse current promotions, coupons, and featured markdowns from the demo catalog.",
    href: "/deals",
    badge: storeName,
  };
  const Heading = headingLevel;

  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-card">
      <div className="grid gap-6 p-6 md:grid-cols-[1.4fr_0.8fr] md:p-8">
        <div className="flex flex-col justify-center gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{banner.label}</Badge>
            <Badge className="bg-discount-promotion-subtle text-discount-promotion">
              {banner.badge}
            </Badge>
          </div>
          <div className="flex flex-col gap-3">
            <Heading className="max-w-3xl font-heading text-4xl font-bold text-foreground md:text-5xl">
              {banner.title}
            </Heading>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
              {banner.description}
            </p>
          </div>
          <Button asChild className="w-fit cursor-pointer">
            <Link href={banner.href}>
              {actionLabel}
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </Button>
        </div>
        <div className="flex min-h-48 items-center justify-center rounded-3xl border border-primary/20 bg-primary/10 p-6 text-primary">
          <div className="flex flex-col items-center gap-3 text-center">
            <SparklesIcon aria-hidden="true" />
            <p className="font-heading text-3xl font-semibold">Fresh Picks</p>
            <p className="text-sm text-primary">
              Offers, featured edits, and new-season essentials.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
