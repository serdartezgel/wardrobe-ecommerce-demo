import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import Stripe from "stripe";

import { OrderStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { sendOrderConfirmationEmail } from "@/lib/email/order-notifications";
import { getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = (await headers()).get("stripe-signature");

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return new Response("Missing Stripe webhook configuration", { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const checkoutSession = event.data.object;
    const orderId = checkoutSession.metadata?.orderId;

    if (orderId && checkoutSession.payment_status === "paid") {
      let didConfirmOrder = false;

      await prisma.$transaction(async (tx) => {
        const order = await tx.order.findUnique({
          where: { id: orderId },
          select: { userId: true, status: true },
        });

        if (!order || order.status !== OrderStatus.PENDING) return;

        await tx.order.update({
          where: { id: orderId },
          data: { status: OrderStatus.CONFIRMED },
        });
        didConfirmOrder = true;

        const cart = await tx.cart.findUnique({
          where: { userId: order.userId },
          select: { id: true },
        });

        if (cart) {
          await tx.cartItem.deleteMany({
            where: { cartId: cart.id },
          });
        }
      });
      revalidatePath("/", "layout");
      revalidatePath("/checkout");
      revalidatePath("/checkout/success");
      revalidatePath("/dashboard/orders");
      revalidatePath(`/dashboard/orders/${orderId}`);
      revalidatePath("/account/orders");

      if (didConfirmOrder) {
        await sendOrderConfirmationEmail(orderId);
      }
    }
  }

  return new Response(null, { status: 200 });
}
