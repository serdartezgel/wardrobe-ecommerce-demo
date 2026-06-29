import { OrderStatus } from "@/generated/prisma/client";
import logger from "@/lib/config/logger";
import { prisma } from "@/lib/db";
import { getStoreSettings } from "@/lib/db/queries/settings.queries";
import { sendEmail } from "@/lib/email";
import { OrderConfirmEmail } from "@/lib/email/templates/order-confirm";
import { OrderShippedEmail } from "@/lib/email/templates/order-shipped";
import { ReturnUpdateEmail } from "@/lib/email/templates/return-update";
import { formatCents, formatDate } from "@/lib/utils/format";

type AddressSnapshot = {
  name: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

type OrderEmailPayload = {
  id: string;
  customerName: string;
  customerEmail: string;
  createdAt: Date;
  shippingMethod: string;
  shippingCents: number;
  taxCents: number;
  subtotalCents: number;
  totalCents: number;
  address: AddressSnapshot;
  items: Array<{
    productName: string;
    variantLabel: string;
    priceCents: number;
    quantity: number;
  }>;
};

function parseAddressSnapshot(snapshot: string): AddressSnapshot {
  try {
    const parsed = JSON.parse(snapshot) as Partial<AddressSnapshot>;

    return {
      name: parsed.name ?? "Unknown recipient",
      line1: parsed.line1 ?? "",
      line2: parsed.line2 ?? null,
      city: parsed.city ?? "",
      state: parsed.state ?? "",
      postalCode: parsed.postalCode ?? "",
      country: parsed.country ?? "",
    };
  } catch {
    return {
      name: "Unknown recipient",
      line1: snapshot,
      line2: null,
      city: "",
      state: "",
      postalCode: "",
      country: "",
    };
  }
}

function getAddressLines(address: AddressSnapshot): string[] {
  return [
    address.name,
    address.line1,
    address.line2,
    `${address.city}, ${address.state} ${address.postalCode}`.trim(),
    address.country,
  ].filter((line): line is string => Boolean(line));
}

async function getOrderEmailPayload(
  orderId: string
): Promise<OrderEmailPayload | null> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      createdAt: true,
      addressSnapshot: true,
      shippingMethod: true,
      shippingCents: true,
      taxCents: true,
      subtotalCents: true,
      totalCents: true,
      user: {
        select: {
          name: true,
          email: true,
        },
      },
      items: {
        orderBy: { id: "asc" },
        select: {
          productName: true,
          variantLabel: true,
          priceCents: true,
          quantity: true,
        },
      },
    },
  });

  if (!order) return null;

  return {
    id: order.id,
    customerName: order.user.name || order.user.email,
    customerEmail: order.user.email,
    createdAt: order.createdAt,
    shippingMethod: order.shippingMethod ?? "Standard shipping",
    shippingCents: order.shippingCents,
    taxCents: order.taxCents,
    subtotalCents: order.subtotalCents,
    totalCents: order.totalCents,
    address: parseAddressSnapshot(order.addressSnapshot),
    items: order.items,
  };
}

async function logEmailFailure(
  error: unknown,
  event: string,
  orderId: string
): Promise<void> {
  logger.error(
    { err: error, event, orderId },
    "Failed to send transactional email."
  );
}

export async function sendOrderConfirmationEmail(
  orderId: string
): Promise<void> {
  try {
    const [settings, order] = await Promise.all([
      getStoreSettings(),
      getOrderEmailPayload(orderId),
    ]);

    if (!order) return;

    await sendEmail(
      {
        to: order.customerEmail,
        subject: `Your ${settings.name} order #${order.id}`,
        react: OrderConfirmEmail({
          storeName: settings.name,
          customerName: order.customerName,
          orderId: order.id,
          orderDate: formatDate(order.createdAt),
          items: order.items.map((item) => ({
            name: item.productName,
            variantLabel: item.variantLabel,
            quantity: item.quantity,
            price: formatCents(item.priceCents),
            lineTotal: formatCents(item.priceCents * item.quantity),
          })),
          subtotal: formatCents(order.subtotalCents),
          shipping: formatCents(order.shippingCents),
          tax: formatCents(order.taxCents),
          total: formatCents(order.totalCents),
          shippingMethod: order.shippingMethod,
          shippingAddress: getAddressLines(order.address),
        }),
      },
      {
        idempotencyKey: `order-confirmation/${order.id}`,
      }
    );
  } catch (error) {
    await logEmailFailure(error, "order-confirmation", orderId);
  }
}

export async function sendOrderShippedEmail(orderId: string): Promise<void> {
  try {
    const [settings, order] = await Promise.all([
      getStoreSettings(),
      getOrderEmailPayload(orderId),
    ]);

    if (!order) return;

    await sendEmail(
      {
        to: order.customerEmail,
        subject: `Your ${settings.name} order has shipped`,
        react: OrderShippedEmail({
          storeName: settings.name,
          customerName: order.customerName,
          orderId: order.id,
          shippingMethod: order.shippingMethod,
        }),
      },
      {
        idempotencyKey: `order-shipped/${order.id}`,
      }
    );
  } catch (error) {
    await logEmailFailure(error, "order-shipped", orderId);
  }
}

export async function sendReturnUpdateEmail(
  orderId: string,
  status: typeof OrderStatus.RETURN_APPROVED | typeof OrderStatus.RETURN_REJECTED
): Promise<void> {
  try {
    const [settings, order] = await Promise.all([
      getStoreSettings(),
      getOrderEmailPayload(orderId),
    ]);

    if (!order) return;

    const outcome = status === OrderStatus.RETURN_APPROVED ? "approved" : "rejected";

    await sendEmail(
      {
        to: order.customerEmail,
        subject: `Update on your ${settings.name} return request`,
        react: ReturnUpdateEmail({
          storeName: settings.name,
          customerName: order.customerName,
          orderId: order.id,
          outcome,
        }),
      },
      {
        idempotencyKey: `return-update/${order.id}/${status}`,
      }
    );
  } catch (error) {
    await logEmailFailure(error, "return-update", orderId);
  }
}
