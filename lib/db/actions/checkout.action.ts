"use server";

import { revalidatePath } from "next/cache";

import { OrderStatus } from "@/generated/prisma/client";
import { requireRole } from "@/lib/auth/auth";
import { RequestError } from "@/lib/config/http-errors";
import { getCart, type CartView } from "@/lib/db/queries/cart.queries";
import {
  getStoreSettings,
} from "@/lib/db/queries/settings.queries";
import { sendOrderConfirmationEmail } from "@/lib/email/order-notifications";
import action from "@/lib/handlers/action";
import handleError from "@/lib/handlers/error";
import {
  createCheckoutSession,
  expireCheckoutSession,
  getStripe,
} from "@/lib/stripe";
import {
  createCheckoutOrderSchema,
  type CreateCheckoutOrderInput,
  syncCheckoutPaymentSchema,
  type SyncCheckoutPaymentInput,
} from "@/lib/validations/checkout.validation";
import type { ShippingTierInput } from "@/lib/validations/settings.validation";

export type CheckoutOrderResult = {
  orderId: string;
  clientSecret: string;
  cart: CartView;
};

type AddressSnapshot = {
  name: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

function revalidateCheckoutSurfaces(orderId: string): void {
  revalidatePath("/", "layout");
  revalidatePath("/checkout");
  revalidatePath("/dashboard/orders");
  revalidatePath(`/dashboard/orders/${orderId}`);
  revalidatePath("/account/orders");
}

function getShippingCents(
  tier: ShippingTierInput,
  subtotalCents: number
): number {
  const freeOverCents = tier.freeOverCents ?? null;

  if (freeOverCents !== null && subtotalCents >= freeOverCents) {
    return 0;
  }

  return tier.feeCents;
}

export async function createCheckoutOrder(
  params: CreateCheckoutOrderInput
): Promise<ActionResponse<CheckoutOrderResult>> {
  const actionResult = await action({
    params,
    schema: createCheckoutOrderSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse<CheckoutOrderResult>;
  }

  const { params: validated, session, prisma } = actionResult;
  let checkoutSessionId: string | null = null;

  try {
    requireRole(session!, "customer");

    const [settings, cart] = await Promise.all([
      getStoreSettings(),
      getCart(session!.user.id),
    ]);

    if (cart.items.length === 0) {
      throw new RequestError(400, "Your cart is empty.");
    }

    const shippingTier = settings.shippingTiers.find(
      (tier) => tier.id === validated!.shippingTierId
    );

    if (!shippingTier) {
      throw new RequestError(400, "Select a valid shipping method.");
    }

    const shippingCents = getShippingCents(shippingTier, cart.subtotalCents);
    const taxCents = Math.round((cart.subtotalCents * settings.taxRateBps) / 10000);
    const totalCents = cart.subtotalCents + shippingCents + taxCents;
    const orderId = crypto.randomUUID();
    const checkoutSession = await createCheckoutSession({
      customerEmail: session!.user.email,
      orderId,
      lineItems: [
        ...cart.items.map((item) => ({
          name: `${item.name} - ${item.variantLabel}`,
          quantity: item.quantity,
          unitAmountCents: item.priceCents,
        })),
        ...(shippingCents > 0
          ? [
              {
                name: `Shipping - ${shippingTier.name}`,
                quantity: 1,
                unitAmountCents: shippingCents,
              },
            ]
          : []),
        ...(taxCents > 0
          ? [
              {
                name: "Estimated tax",
                quantity: 1,
                unitAmountCents: taxCents,
              },
            ]
          : []),
      ],
    });

    checkoutSessionId = checkoutSession.id;

    if (!checkoutSession.client_secret) {
      throw new RequestError(500, "Stripe did not return a client secret.");
    }

    await prisma.$transaction(async (tx) => {
      const cartRecord = await tx.cart.findUnique({
        where: { userId: session!.user.id },
        select: {
          id: true,
          items: {
            orderBy: { createdAt: "asc" },
            select: {
              id: true,
              quantity: true,
              variant: {
                select: {
                  id: true,
                  stock: true,
                  size: true,
                  color: true,
                  priceCents: true,
                  product: {
                    select: {
                      name: true,
                      isActive: true,
                      isPublished: true,
                      images: {
                        orderBy: { displayOrder: "asc" },
                        take: 1,
                        select: { url: true },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!cartRecord || cartRecord.items.length === 0) {
        throw new RequestError(400, "Your cart is empty.");
      }

      const validItems = cartRecord.items.filter(
        (item) =>
          item.variant.product.isActive && item.variant.product.isPublished
      );

      if (validItems.length !== cart.items.length) {
        throw new RequestError(400, "Some cart items are no longer available.");
      }

      for (const item of validItems) {
        if (item.quantity > item.variant.stock) {
          throw new RequestError(
            400,
            `${item.variant.product.name} does not have enough stock.`
          );
        }
      }

      let addressSnapshot: AddressSnapshot;

      if (validated!.address.mode === "saved") {
        const savedAddress = await tx.address.findFirst({
          where: {
            id: validated!.address.addressId,
            userId: session!.user.id,
          },
          select: {
            line1: true,
            line2: true,
            city: true,
            state: true,
            postalCode: true,
            country: true,
          },
        });

        if (!savedAddress) {
          throw new RequestError(404, "Saved address not found.");
        }

        addressSnapshot = {
          name: session!.user.name,
          line1: savedAddress.line1,
          line2: savedAddress.line2,
          city: savedAddress.city,
          state: savedAddress.state,
          postalCode: savedAddress.postalCode,
          country: savedAddress.country,
        };
      } else {
        const existingAddressCount = await tx.address.count({
          where: { userId: session!.user.id },
        });
        const address = await tx.address.create({
          data: {
            userId: session!.user.id,
            label: validated!.address.address.label?.trim() || null,
            line1: validated!.address.address.line1,
            line2: validated!.address.address.line2?.trim() || null,
            city: validated!.address.address.city,
            state: validated!.address.address.state,
            postalCode: validated!.address.address.postalCode,
            country: validated!.address.address.country,
            isDefault: existingAddressCount === 0,
          },
          select: {
            line1: true,
            line2: true,
            city: true,
            state: true,
            postalCode: true,
            country: true,
          },
        });

        addressSnapshot = {
          name: session!.user.name,
          line1: address.line1,
          line2: address.line2,
          city: address.city,
          state: address.state,
          postalCode: address.postalCode,
          country: address.country,
        };
      }

      await tx.order.create({
        data: {
          id: orderId,
          userId: session!.user.id,
          status: OrderStatus.PENDING,
          addressSnapshot: JSON.stringify(addressSnapshot),
          paymentIntentId: checkoutSession.id,
          shippingMethod: shippingTier.name,
          shippingCents,
          taxCents,
          subtotalCents: cart.subtotalCents,
          totalCents,
          items: {
            create: validItems.map((item) => ({
              variantId: item.variant.id,
              productName: item.variant.product.name,
              variantLabel: `${item.variant.color} / ${item.variant.size}`,
              priceCents: item.variant.priceCents,
              quantity: item.quantity,
              imageUrl: item.variant.product.images[0]?.url ?? "",
            })),
          },
        },
      });

      for (const item of validItems) {
        await tx.productVariant.update({
          where: { id: item.variant.id },
          data: { stock: { decrement: item.quantity } },
        });
      }
    });

    revalidateCheckoutSurfaces(orderId);

    return {
      success: true,
      data: {
        orderId,
        clientSecret: checkoutSession.client_secret,
        cart: await getCart(session!.user.id),
      },
    };
  } catch (error) {
    if (checkoutSessionId) {
      await expireCheckoutSession(checkoutSessionId).catch(() => undefined);
    }

    return handleError(error) as ActionResponse<CheckoutOrderResult>;
  }
}

export async function syncCheckoutPayment(
  params: SyncCheckoutPaymentInput
): Promise<ActionResponse<CartView>> {
  const actionResult = await action({
    params,
    schema: syncCheckoutPaymentSchema,
    authorize: true,
  });

  if (actionResult instanceof Error) {
    return handleError(actionResult) as ActionResponse<CartView>;
  }

  const { params: validated, session, prisma } = actionResult;

  try {
    requireRole(session!, "customer");

    const order = await prisma.order.findFirst({
      where: { id: validated!.orderId, userId: session!.user.id },
      select: {
        id: true,
        status: true,
        paymentIntentId: true,
        userId: true,
      },
    });

    if (!order) {
      throw new RequestError(404, "Order not found.");
    }

    let isPaid = order.status === OrderStatus.CONFIRMED;

    if (!isPaid) {
      if (!order.paymentIntentId) {
        throw new RequestError(400, "Stripe session was not recorded.");
      }

      const checkoutSession = await getStripe().checkout.sessions.retrieve(
        order.paymentIntentId
      );

      if (checkoutSession.metadata?.orderId !== order.id) {
        throw new RequestError(400, "Stripe session does not match this order.");
      }

      isPaid = checkoutSession.payment_status === "paid";
    }

    let didConfirmOrder = false;

    if (isPaid) {
      await prisma.$transaction(async (tx) => {
        if (order.status === OrderStatus.PENDING) {
          await tx.order.update({
            where: { id: order.id },
            data: { status: OrderStatus.CONFIRMED },
          });
          didConfirmOrder = true;
        }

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

      revalidateCheckoutSurfaces(order.id);
      revalidatePath("/checkout/success");

      if (didConfirmOrder) {
        await sendOrderConfirmationEmail(order.id);
      }
    }

    return {
      success: true,
      data: await getCart(session!.user.id),
    };
  } catch (error) {
    return handleError(error) as ActionResponse<CartView>;
  }
}
