import Stripe from "stripe";

import { RequestError } from "@/lib/config/http-errors";

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new RequestError(500, "Stripe is not configured.");
  }

  stripeClient ??= new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2026-05-27.dahlia",
    typescript: true,
  });

  return stripeClient;
}

type CheckoutLineItem = {
  name: string;
  quantity: number;
  unitAmountCents: number;
};

export async function createCheckoutSession({
  customerEmail,
  lineItems,
  orderId,
}: {
  customerEmail: string;
  lineItems: CheckoutLineItem[];
  orderId: string;
}): Promise<Stripe.Checkout.Session> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  return getStripe().checkout.sessions.create({
    ui_mode: "elements",
    mode: "payment",
    customer_email: customerEmail,
    line_items: lineItems.map((item) => ({
      price_data: {
        currency: "usd",
        product_data: { name: item.name },
        unit_amount: item.unitAmountCents,
      },
      quantity: item.quantity,
    })),
    return_url: `${appUrl}/checkout/success?orderId=${orderId}&session_id={CHECKOUT_SESSION_ID}`,
    metadata: { orderId },
  });
}

export async function expireCheckoutSession(sessionId: string): Promise<void> {
  await getStripe().checkout.sessions.expire(sessionId);
}
