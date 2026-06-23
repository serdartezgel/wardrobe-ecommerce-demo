import { prisma } from "@/lib/db";

export type CartLineItem = {
  id: string;
  variantId: string;
  productId: string;
  name: string;
  variantLabel: string;
  priceCents: number;
  quantity: number;
  stock: number;
  imageUrl: string | null;
  slug: string;
  categorySlug: string;
};

export type CartView = {
  id: string | null;
  items: CartLineItem[];
  itemCount: number;
  subtotalCents: number;
};

type CartRaw = NonNullable<Awaited<ReturnType<typeof getCartRaw>>>;

function getCartRaw(userId: string) {
  return prisma.cart.findUnique({
    where: { userId },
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
              productId: true,
              size: true,
              color: true,
              priceCents: true,
              stock: true,
              product: {
                select: {
                  name: true,
                  slug: true,
                  isActive: true,
                  isPublished: true,
                  category: {
                    select: {
                      slug: true,
                    },
                  },
                  images: {
                    orderBy: { displayOrder: "asc" },
                    take: 1,
                    select: {
                      url: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
}

function toCartView(cart: CartRaw | null): CartView {
  if (!cart) {
    return {
      id: null,
      items: [],
      itemCount: 0,
      subtotalCents: 0,
    };
  }

  const items = cart.items
    .filter(
      (item) => item.variant.product.isActive && item.variant.product.isPublished
    )
    .map<CartLineItem>((item) => ({
      id: item.id,
      variantId: item.variant.id,
      productId: item.variant.productId,
      name: item.variant.product.name,
      variantLabel: `${item.variant.color} / ${item.variant.size}`,
      priceCents: item.variant.priceCents,
      quantity: item.quantity,
      stock: item.variant.stock,
      imageUrl: item.variant.product.images[0]?.url ?? null,
      slug: item.variant.product.slug,
      categorySlug: item.variant.product.category.slug,
    }));

  return {
    id: cart.id,
    items,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotalCents: items.reduce(
      (total, item) => total + item.priceCents * item.quantity,
      0
    ),
  };
}

export async function getCart(userId: string): Promise<CartView> {
  return toCartView(await getCartRaw(userId));
}
