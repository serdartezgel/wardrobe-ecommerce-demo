"use client";

import {
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  useCartActions,
  useCartItems,
  useCartSummary,
} from "@/lib/stores/cart-store";
import { formatCents } from "@/lib/utils/format";
import { cn } from "@/lib/utils/index";

type CartPanelProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function CartPanel({ isOpen, onClose }: CartPanelProps) {
  const items = useCartItems();
  const { itemCount, subtotalCents } = useCartSummary();
  const { removeItem, updateQuantity } = useCartActions();

  return (
    <aside
      aria-label="Shopping cart"
      aria-hidden={!isOpen}
      className={cn(
        "pointer-events-none fixed inset-x-0 top-16 bottom-0 z-40 md:absolute md:inset-x-auto md:top-4 md:right-4 md:bottom-auto",
        !isOpen && "hidden"
      )}
    >
      <div className="pointer-events-auto flex h-full flex-col border-b border-border bg-card shadow-xl md:h-auto md:max-h-[calc(100svh-6rem)] md:w-105 md:rounded-3xl md:border">
        <div className="flex items-center justify-between gap-4 border-b border-border p-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-heading text-xl font-semibold text-foreground">
              Your Cart
            </h2>
            <p className="text-sm text-muted-foreground">
              {itemCount === 1 ? "1 item" : `${itemCount} items`}
            </p>
          </div>
          <Button
            aria-label="Close cart"
            className="cursor-pointer"
            size="icon"
            type="button"
            variant="ghost"
            onClick={onClose}
          >
            <XIcon />
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center md:min-h-80">
            <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <ShoppingBagIcon />
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-heading text-lg font-semibold text-foreground">
                Your cart is empty.
              </p>
              <p className="text-sm text-muted-foreground">
                Add products as you browse and they will appear here.
              </p>
            </div>
            <Button
              className="cursor-pointer"
              type="button"
              variant="outline"
              onClick={onClose}
            >
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="min-h-0 flex-1">
              <div className="flex flex-col gap-4 p-4">
                {items.map((item) => (
                  <div key={item.variantId} className="flex gap-3">
                    <Link
                      href={`/${item.categorySlug}/${item.slug}`}
                      className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-muted"
                      onClick={onClose}
                    >
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                        unoptimized
                      />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={`/${item.categorySlug}/${item.slug}`}
                            className="line-clamp-2 font-heading text-sm font-semibold text-foreground hover:text-primary"
                            onClick={onClose}
                          >
                            {item.name}
                          </Link>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {item.variantLabel}
                          </p>
                        </div>
                        <Button
                          aria-label={`Remove ${item.name}`}
                          className="cursor-pointer"
                          size="icon-xs"
                          type="button"
                          variant="ghost"
                          onClick={() => removeItem(item.variantId)}
                        >
                          <Trash2Icon />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-1 rounded-full border border-border p-1">
                          <Button
                            aria-label={`Decrease ${item.name} quantity`}
                            className="cursor-pointer"
                            size="icon-xs"
                            type="button"
                            variant="ghost"
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity - 1)
                            }
                          >
                            <MinusIcon />
                          </Button>
                          <span className="min-w-6 text-center text-xs font-medium text-foreground">
                            {item.quantity}
                          </span>
                          <Button
                            aria-label={`Increase ${item.name} quantity`}
                            className="cursor-pointer"
                            size="icon-xs"
                            type="button"
                            variant="ghost"
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity + 1)
                            }
                          >
                            <PlusIcon />
                          </Button>
                        </div>
                        <p className="text-sm font-semibold text-foreground">
                          {formatCents(item.priceCents * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <div className="border-t border-border p-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="font-semibold text-foreground">
                  {formatCents(subtotalCents)}
                </span>
              </div>
              <Separator className="my-4" />
              <div className="flex flex-col gap-2">
                <Button asChild className="cursor-pointer">
                  <Link href="/checkout" onClick={onClose}>
                    Checkout
                  </Link>
                </Button>
                <Button
                  className="cursor-pointer"
                  type="button"
                  variant="outline"
                  onClick={onClose}
                >
                  Continue Shopping
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
