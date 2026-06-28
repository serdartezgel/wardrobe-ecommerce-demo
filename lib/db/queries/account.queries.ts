import { OrderStatus, ReviewStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";

export type CustomerProfile = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type CustomerOrderRow = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  status: OrderStatus;
  itemCount: number;
  totalCents: number;
};

export type AccountOrderAddressSnapshot = {
  name: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type AccountOrderItem = {
  id: string;
  productName: string;
  variantLabel: string;
  priceCents: number;
  quantity: number;
  imageUrl: string;
};

export type AccountOrderDetail = CustomerOrderRow & {
  paymentIntentId: string | null;
  shippingMethod: string | null;
  shippingCents: number;
  taxCents: number;
  subtotalCents: number;
  address: AccountOrderAddressSnapshot;
  items: AccountOrderItem[];
};

export type CustomerAddress = {
  id: string;
  label: string | null;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type CustomerWishlistItem = {
  id: string;
  productId: string;
  name: string;
  slug: string;
  categorySlug: string;
  brandName: string;
  imageUrl: string | null;
  minPriceCents: number | null;
  totalStock: number;
  createdAt: Date;
};

export type CustomerReview = {
  id: string;
  productName: string;
  productSlug: string;
  categorySlug: string;
  rating: number;
  body: string;
  status: ReviewStatus;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export async function getCustomerProfile(
  userId: string
): Promise<CustomerProfile | null> {
  return prisma.user.findFirst({
    where: { id: userId, role: "customer" },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function getCustomerOrders(
  userId: string
): Promise<CustomerOrderRow[]> {
  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      updatedAt: true,
      status: true,
      totalCents: true,
      items: { select: { quantity: true } },
    },
  });

  return orders.map((order) => ({
    id: order.id,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    status: order.status,
    itemCount: order.items.reduce((total, item) => total + item.quantity, 0),
    totalCents: order.totalCents,
  }));
}

export async function getCustomerOrderDetail(
  userId: string,
  orderId: string
): Promise<AccountOrderDetail | null> {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    select: {
      id: true,
      createdAt: true,
      updatedAt: true,
      status: true,
      addressSnapshot: true,
      paymentIntentId: true,
      shippingMethod: true,
      shippingCents: true,
      taxCents: true,
      subtotalCents: true,
      totalCents: true,
      items: {
        orderBy: { id: "asc" },
        select: {
          id: true,
          productName: true,
          variantLabel: true,
          priceCents: true,
          quantity: true,
          imageUrl: true,
        },
      },
    },
  });

  if (!order) return null;

  return {
    id: order.id,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    status: order.status,
    itemCount: order.items.reduce((total, item) => total + item.quantity, 0),
    totalCents: order.totalCents,
    paymentIntentId: order.paymentIntentId,
    shippingMethod: order.shippingMethod,
    shippingCents: order.shippingCents,
    taxCents: order.taxCents,
    subtotalCents: order.subtotalCents,
    address: parseAddressSnapshot(order.addressSnapshot),
    items: order.items,
  };
}

export async function getCustomerAddresses(
  userId: string
): Promise<CustomerAddress[]> {
  return prisma.address.findMany({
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
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function getCustomerWishlist(
  userId: string
): Promise<CustomerWishlistItem[]> {
  const wishlist = await prisma.wishlist.findUnique({
    where: { userId },
    select: {
      items: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          createdAt: true,
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              isActive: true,
              isPublished: true,
              brand: { select: { name: true } },
              category: { select: { slug: true } },
              images: {
                orderBy: { displayOrder: "asc" },
                take: 1,
                select: { url: true },
              },
              variants: {
                select: {
                  priceCents: true,
                  stock: true,
                },
              },
            },
          },
        },
      },
    },
  });

  return (wishlist?.items ?? [])
    .filter((item) => item.product.isActive && item.product.isPublished)
    .map((item) => ({
      id: item.id,
      productId: item.product.id,
      name: item.product.name,
      slug: item.product.slug,
      categorySlug: item.product.category.slug,
      brandName: item.product.brand.name,
      imageUrl: item.product.images[0]?.url ?? null,
      minPriceCents:
        item.product.variants.length > 0
          ? Math.min(...item.product.variants.map((variant) => variant.priceCents))
          : null,
      totalStock: item.product.variants.reduce(
        (total, variant) => total + variant.stock,
        0
      ),
      createdAt: item.createdAt,
    }));
}

export async function getCustomerReviews(
  userId: string
): Promise<CustomerReview[]> {
  const reviews = await prisma.review.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      rating: true,
      body: true,
      status: true,
      isApproved: true,
      createdAt: true,
      updatedAt: true,
      product: {
        select: {
          name: true,
          slug: true,
          category: { select: { slug: true } },
        },
      },
    },
  });

  return reviews.map((review) => ({
    id: review.id,
    productName: review.product.name,
    productSlug: review.product.slug,
    categorySlug: review.product.category.slug,
    rating: review.rating,
    body: review.body,
    status: review.status,
    isApproved: review.isApproved,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  }));
}

function parseAddressSnapshot(snapshot: string): AccountOrderAddressSnapshot {
  try {
    const parsed = JSON.parse(snapshot) as Partial<AccountOrderAddressSnapshot>;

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
