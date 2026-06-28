import type { Metadata } from "next";
import Link from "next/link";

import { CheckoutForm } from "@/components/shop/checkout/checkout-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getCheckoutData } from "@/lib/db/queries/checkout.queries";
import { noIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  title: "Checkout",
  robots: noIndexMetadata,
};

export default async function CheckoutPage() {
  const session = await requireAuth();
  requireRole(session, "customer");

  const checkout = await getCheckoutData(session.user.id);

  if (checkout.cart.items.length === 0) {
    return (
      <main className="flex flex-col gap-6">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">
            Checkout
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your cart is empty.
          </p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-start gap-4 p-6">
            <p className="text-sm leading-6 text-muted-foreground">
              Add a few products to your cart before starting checkout.
            </p>
            <Button asChild className="cursor-pointer">
              <Link href="/">Continue Shopping</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-foreground">
          Checkout
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose delivery details, review totals, and pay securely with Stripe.
        </p>
      </div>
      <CheckoutForm
        checkout={checkout}
        publishableKey={process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? null}
      />
    </main>
  );
}
