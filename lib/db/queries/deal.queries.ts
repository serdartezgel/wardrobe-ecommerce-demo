import { prisma } from "@/lib/db";
import { formatCents } from "@/lib/utils/format";

export type PublicDeal = {
  id: string;
  label: string;
  title: string;
  description: string;
  href: string;
  badge: string;
  validUntil: Date;
};

export async function getActiveDeals(): Promise<PublicDeal[]> {
  const now = new Date();
  const [promotions, coupons] = await Promise.all([
    prisma.promotion.findMany({
      where: {
        isActive: true,
        validFrom: { lte: now },
        validUntil: { gte: now },
      },
      orderBy: [{ validUntil: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        code: true,
        type: true,
        discountType: true,
        discountValueCents: true,
        maxDiscountCents: true,
        minPurchaseCents: true,
        usageLimit: true,
        usageCount: true,
        validUntil: true,
      },
    }),
    prisma.coupon.findMany({
      where: {
        isActive: true,
        validFrom: { lte: now },
        validUntil: { gte: now },
      },
      orderBy: [{ validUntil: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        code: true,
        type: true,
        valueCents: true,
        minPurchaseCents: true,
        maxDiscountCents: true,
        usageLimit: true,
        usageCount: true,
        validUntil: true,
      },
    }),
  ]);

  return [
    ...promotions.filter(hasRemainingUsage).map((promotion): PublicDeal => ({
      id: `promotion-${promotion.id}`,
      label: "Active Promotion",
      title: promotion.name,
      description: buildPromotionDescription(promotion),
      href: "/search",
      badge: promotion.code ? `Code ${promotion.code}` : "Automatic",
      validUntil: promotion.validUntil,
    })),
    ...coupons.filter(hasRemainingUsage).map((coupon): PublicDeal => ({
      id: `coupon-${coupon.id}`,
      label: "Active Coupon",
      title: `${formatDiscountValue(coupon.type, coupon.valueCents)} off with ${coupon.code}`,
      description: buildCouponDescription(coupon),
      href: "/search",
      badge: `Code ${coupon.code}`,
      validUntil: coupon.validUntil,
    })),
  ].sort((a, b) => a.validUntil.getTime() - b.validUntil.getTime());
}

function hasRemainingUsage(item: {
  usageLimit: number | null;
  usageCount: number;
}): boolean {
  return item.usageLimit === null || item.usageCount < item.usageLimit;
}

function buildPromotionDescription(promotion: {
  type: string;
  discountType: string | null;
  discountValueCents: number | null;
  maxDiscountCents: number | null;
  minPurchaseCents: number | null;
}): string {
  if (promotion.type === "FREE_SHIPPING") {
    return promotion.minPurchaseCents
      ? `Free shipping on qualifying orders over ${formatDealMoney(promotion.minPurchaseCents)}.`
      : "Free shipping on qualifying orders for a limited time.";
  }

  if (promotion.discountType && promotion.discountValueCents) {
    const value = formatDiscountValue(
      promotion.discountType,
      promotion.discountValueCents
    );
    const minimum = promotion.minPurchaseCents
      ? ` on orders over ${formatDealMoney(promotion.minPurchaseCents)}`
      : "";
    const cap = promotion.maxDiscountCents
      ? ` Max discount ${formatDealMoney(promotion.maxDiscountCents)}.`
      : "";

    return `${value} off${minimum}.${cap}`;
  }

  return "Limited-time savings on selected products and collections.";
}

function buildCouponDescription(coupon: {
  type: string;
  valueCents: number;
  minPurchaseCents: number | null;
  maxDiscountCents: number | null;
}): string {
  const minimum = coupon.minPurchaseCents
    ? ` on orders over ${formatDealMoney(coupon.minPurchaseCents)}`
    : "";
  const cap = coupon.maxDiscountCents
    ? ` Max discount ${formatDealMoney(coupon.maxDiscountCents)}.`
    : "";

  return `${formatDiscountValue(coupon.type, coupon.valueCents)} off${minimum}.${cap}`;
}

function formatDiscountValue(type: string, valueCents: number): string {
  if (type === "PERCENTAGE") return `${valueCents}%`;
  return formatDealMoney(valueCents);
}

function formatDealMoney(cents: number): string {
  return formatCents(cents).replace(".00", "");
}
