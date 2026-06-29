import type { Metadata } from "next";
import {
  BadgePercentIcon,
  CalendarClockIcon,
  CircleDotIcon,
  LayersIcon,
  ListChecksIcon,
  MegaphoneIcon,
  ReceiptTextIcon,
  TicketPercentIcon,
} from "lucide-react";

import { CouponsManager } from "@/components/dashboard/discounts/coupons-manager";
import {
  DiscountTabs,
  discountTabs,
  type DiscountTabValue,
} from "@/components/dashboard/discounts/discount-tabs";
import { PromotionsManager } from "@/components/dashboard/discounts/promotions-manager";
import { KpiCard } from "@/components/dashboard/overview/kpi-card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import {
  getCouponKpis,
  getCoupons,
  getDiscountCollections,
  getDiscountFormOptions,
  getPromotionKpis,
  getPromotions,
} from "@/lib/db/queries/discount.queries";

interface DiscountsPageProps {
  searchParams: Promise<{ tab?: string | string[] }>;
}

export const metadata: Metadata = {
  title: "Discounts",
};

function parseActiveTab(tab: string | string[] | undefined): DiscountTabValue {
  const value = Array.isArray(tab) ? tab[0] : tab;
  const match = discountTabs.find((item) => item.value === value);

  return match?.value ?? "promotions";
}

async function renderTabContent(activeTab: DiscountTabValue) {
  if (activeTab === "coupons") {
    const [coupons, kpis, collections] = await Promise.all([
      getCoupons(),
      getCouponKpis(),
      getDiscountCollections(),
    ]);

    return (
      <>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            icon={TicketPercentIcon}
            label="Total Coupons"
            value={kpis.totalCoupons.toLocaleString("en-US")}
            helper="Code-based discounts"
          />
          <KpiCard
            icon={CircleDotIcon}
            label="Active Coupons"
            value={kpis.activeCoupons.toLocaleString("en-US")}
            helper="Available to shoppers"
          />
          <KpiCard
            icon={ReceiptTextIcon}
            label="Redeemed Uses"
            value={kpis.redeemedUses.toLocaleString("en-US")}
            helper="Total coupon redemptions"
          />
          <KpiCard
            icon={LayersIcon}
            label="Scoped Coupons"
            value={kpis.collectionScopedCoupons.toLocaleString("en-US")}
            helper="Limited to collections"
          />
        </section>
        <CouponsManager coupons={coupons} collections={collections} />
      </>
    );
  }

  const [promotions, kpis, options] = await Promise.all([
    getPromotions(),
    getPromotionKpis(),
    getDiscountFormOptions(),
  ]);

  return (
    <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={MegaphoneIcon}
          label="Total Promotions"
          value={kpis.totalPromotions.toLocaleString("en-US")}
          helper="Automatic discount rules"
        />
        <KpiCard
          icon={BadgePercentIcon}
          label="Active Promotions"
          value={kpis.activePromotions.toLocaleString("en-US")}
          helper="Running right now"
        />
        <KpiCard
          icon={CalendarClockIcon}
          label="Upcoming Promotions"
          value={kpis.upcomingPromotions.toLocaleString("en-US")}
          helper="Scheduled for later"
        />
        <KpiCard
          icon={ListChecksIcon}
          label="Scoped Promotions"
          value={kpis.scopedPromotions.toLocaleString("en-US")}
          helper="Targeted or storewide"
        />
      </section>
      <PromotionsManager promotions={promotions} options={options} />
    </>
  );
}

export default async function DiscountsPage({
  searchParams,
}: DiscountsPageProps) {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const { tab } = await searchParams;
  const activeTab = parseActiveTab(tab);
  const content = await renderTabContent(activeTab);

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">
          Discounts & Coupons
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage automatic promotions and code-based offers for the storefront.
        </p>
      </div>
      <DiscountTabs activeTab={activeTab}>{content}</DiscountTabs>
    </main>
  );
}
