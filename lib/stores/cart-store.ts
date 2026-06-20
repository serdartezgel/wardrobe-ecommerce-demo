"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";

export type CartStoreItem = {
  variantId: string;
  productId: string;
  name: string;
  variantLabel: string;
  priceCents: number;
  quantity: number;
  imageUrl: string;
  slug: string;
  categorySlug: string;
};

type CartStore = {
  items: CartStoreItem[];
  addItem: (item: CartStoreItem) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalCents: () => number;
};

const clampQuantity = (quantity: number): number => Math.max(1, quantity);

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find(
            (entry) => entry.variantId === item.variantId
          );

          if (!existing) {
            return {
              items: [
                ...state.items,
                { ...item, quantity: clampQuantity(item.quantity) },
              ],
            };
          }

          return {
            items: state.items.map((entry) =>
              entry.variantId === item.variantId
                ? {
                    ...entry,
                    quantity: entry.quantity + clampQuantity(item.quantity),
                  }
                : entry
            ),
          };
        }),
      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((item) => item.variantId !== variantId),
        })),
      updateQuantity: (variantId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.variantId === variantId
              ? { ...item, quantity: clampQuantity(quantity) }
              : item
          ),
        })),
      clearCart: () => set({ items: [] }),
      getTotalItems: () =>
        get().items.reduce((total, item) => total + item.quantity, 0),
      getTotalCents: () =>
        get().items.reduce(
          (total, item) => total + item.priceCents * item.quantity,
          0
        ),
    }),
    {
      name: "wardrobe-guest-cart",
      version: 1,
    }
  )
);

export function useCartItems(): CartStoreItem[] {
  return useCartStore(useShallow((state) => state.items));
}

export function useCartSummary(): {
  itemCount: number;
  subtotalCents: number;
} {
  return useCartStore(
    useShallow((state) => ({
      itemCount: state.getTotalItems(),
      subtotalCents: state.getTotalCents(),
    }))
  );
}

export function useCartActions(): Pick<
  CartStore,
  "addItem" | "removeItem" | "updateQuantity" | "clearCart"
> {
  return useCartStore(
    useShallow((state) => ({
      addItem: state.addItem,
      removeItem: state.removeItem,
      updateQuantity: state.updateQuantity,
      clearCart: state.clearCart,
    }))
  );
}
