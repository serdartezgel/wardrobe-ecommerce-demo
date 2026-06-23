import { OrderStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { getCart, type CartView } from "@/lib/db/queries/cart.queries";
import {
  getStoreSettings,
  type StoreSettingsView,
} from "@/lib/db/queries/settings.queries";

export type CheckoutAddress = {
  id: string;
  label: string | null;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

export type CheckoutData = {
  cart: CartView;
  addresses: CheckoutAddress[];
  settings: Pick<
    StoreSettingsView,
    "shippingTiers" | "taxRateBps" | "taxRatePercent"
  >;
};

export type CheckoutSuccessOrder = {
  id: string;
  status: OrderStatus;
  totalCents: number;
  itemCount: number;
};

export async function getCheckoutData(userId: string): Promise<CheckoutData> {
  const [cart, addresses, settings] = await Promise.all([
    getCart(userId),
    prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        label: true,
        line1: true,
        line2: true,
        city: true,
        state: true,
        postalCode: true,
        country: true,
        isDefault: true,
      },
    }),
    getStoreSettings(),
  ]);

  return {
    cart,
    addresses,
    settings: {
      shippingTiers: settings.shippingTiers,
      taxRateBps: settings.taxRateBps,
      taxRatePercent: settings.taxRatePercent,
    },
  };
}

export async function getCheckoutSuccessOrder(
  userId: string,
  orderId: string
): Promise<CheckoutSuccessOrder | null> {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    select: {
      id: true,
      status: true,
      totalCents: true,
      items: { select: { quantity: true } },
    },
  });

  if (!order) return null;

  return {
    id: order.id,
    status: order.status,
    totalCents: order.totalCents,
    itemCount: order.items.reduce((total, item) => total + item.quantity, 0),
  };
}
