import type { AuditLog, StoreSettings } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import type { ShippingTierInput } from "@/lib/validations/settings.validation";

export type StoreSettingsView = Omit<StoreSettings, "shippingTiersJson"> & {
  shippingTiers: ShippingTierInput[];
  taxRatePercent: number;
};

export type StoreBranding = {
  name: string;
  logoUrl: string | null;
};

export type AuditLogRow = AuditLog & {
  actorName: string;
};

const fallbackShippingTiers: ShippingTierInput[] = [
  { id: "standard", name: "Standard", feeCents: 599, freeOverCents: 7500 },
];

function normalizeTier(
  tier: Partial<ShippingTierInput>,
  index: number
): ShippingTierInput {
  return {
    id: tier.id ?? `tier-${index + 1}`,
    name: tier.name ?? `Tier ${index + 1}`,
    feeCents: tier.feeCents ?? 0,
    freeOverCents: tier.freeOverCents ?? null,
  };
}

export function parseShippingTiers(value: string): ShippingTierInput[] {
  try {
    const parsed = JSON.parse(value) as Array<Partial<ShippingTierInput>>;

    if (!Array.isArray(parsed) || parsed.length === 0) {
      return fallbackShippingTiers;
    }

    return parsed.map(normalizeTier);
  } catch {
    return fallbackShippingTiers;
  }
}

export async function getStoreSettings(): Promise<StoreSettingsView> {
  const settings = await prisma.storeSettings.findFirst({
    orderBy: { createdAt: "asc" },
  });

  if (settings) {
    return {
      ...settings,
      shippingTiers: parseShippingTiers(settings.shippingTiersJson),
      taxRatePercent: settings.taxRateBps / 100,
    };
  }

  const created = await prisma.storeSettings.create({
    data: {
      name: "Wardrobe",
      contactEmail: "support@wardrobe.test",
      taxRateBps: 800,
      shippingTiersJson: JSON.stringify(fallbackShippingTiers),
    },
  });

  return {
    ...created,
    shippingTiers: fallbackShippingTiers,
    taxRatePercent: created.taxRateBps / 100,
  };
}

export async function getStoreBranding(): Promise<StoreBranding> {
  const settings = await getStoreSettings();

  return {
    name: settings.name,
    logoUrl: settings.logoUrl,
  };
}

export async function getAuditLogs(): Promise<AuditLogRow[]> {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const actorIds = [...new Set(logs.map((log) => log.actorId))];
  const actors = await prisma.user.findMany({
    where: { id: { in: actorIds } },
    select: { id: true, name: true, email: true },
  });
  const actorMap = new Map(
    actors.map((actor) => [actor.id, actor.name || actor.email])
  );

  return logs.map((log) => ({
    ...log,
    actorName: actorMap.get(log.actorId) ?? "Unknown user",
  }));
}
