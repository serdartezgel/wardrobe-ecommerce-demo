"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { HeartIcon, ShoppingCartIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toggleWishlist } from "@/lib/db/actions/wishlist.action";
import type {
  CustomerProductState,
  PublicProductDetail,
} from "@/lib/db/queries/product.queries";
import { useCartActions } from "@/lib/stores/cart-store";
import { formatCents } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

type ProductPurchasePanelProps = {
  product: PublicProductDetail;
  customerState: CustomerProductState;
  userRole?: string;
};

export function ProductPurchasePanel({
  product,
  customerState,
  userRole,
}: ProductPurchasePanelProps) {
  const firstAvailableVariant =
    product.variants.find((variant) => variant.stock > 0) ??
    product.variants[0] ??
    null;
  const [selectedVariantId, setSelectedVariantId] = useState(
    firstAvailableVariant?.id ?? ""
  );
  const [isWishlisted, setIsWishlisted] = useState(
    customerState.isWishlisted
  );
  const [isPending, startTransition] = useTransition();
  const { addItem } = useCartActions();

  const selectedVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    firstAvailableVariant;
  const colors = useMemo(
    () => Array.from(new Set(product.variants.map((variant) => variant.color))),
    [product.variants]
  );
  const sizesForColor = useMemo(
    () =>
      product.variants.filter(
        (variant) => variant.color === selectedVariant?.color
      ),
    [product.variants, selectedVariant?.color]
  );
  const canUseCustomerActions = userRole === "customer";
  const canAddToCart =
    canUseCustomerActions && Boolean(selectedVariant && selectedVariant.stock > 0);

  function handleColorChange(color: string) {
    const nextVariant =
      product.variants.find(
        (variant) => variant.color === color && variant.stock > 0
      ) ?? product.variants.find((variant) => variant.color === color);

    if (nextVariant) setSelectedVariantId(nextVariant.id);
  }

  function handleAddToCart() {
    if (!selectedVariant || !canAddToCart) return;

    addItem({
      variantId: selectedVariant.id,
      productId: product.id,
      name: product.name,
      variantLabel: `${selectedVariant.color} / ${selectedVariant.size}`,
      priceCents: selectedVariant.priceCents,
      quantity: 1,
      imageUrl: product.images[0]?.url ?? "",
      slug: product.slug,
      categorySlug: product.categorySlug,
    });
    toast.success("Added to cart.");
  }

  function handleWishlistToggle() {
    if (!canUseCustomerActions) return;

    startTransition(async () => {
      const result = await toggleWishlist({ productId: product.id });

      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      setIsWishlisted(result.data.isWishlisted);
      toast.success(
        result.data.isWishlisted ? "Added to wishlist." : "Removed from wishlist."
      );
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium uppercase text-muted-foreground">
          {product.brandName}
        </p>
        <h1 className="font-heading text-3xl font-bold text-foreground lg:text-4xl">
          {product.name}
        </h1>
        <p className="text-xl font-semibold text-foreground">
          {selectedVariant ? formatCents(selectedVariant.priceCents) : "No price"}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-foreground">Color</p>
          <p className="text-sm text-muted-foreground">
            {selectedVariant?.color ?? "Unavailable"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => {
            const isSelected = selectedVariant?.color === color;

            return (
              <button
                key={color}
                type="button"
                aria-label={`Select ${color}`}
                aria-pressed={isSelected}
                onClick={() => handleColorChange(color)}
                className={cn(
                  "flex size-9 cursor-pointer items-center justify-center rounded-full border transition-colors",
                  isSelected ? "border-primary" : "border-border"
                )}
              >
                <span
                  className="size-5 rounded-full border border-border bg-muted"
                  style={{ backgroundColor: color }}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-foreground">Size</p>
          <StockLabel variant={selectedVariant} />
        </div>
        <div className="flex flex-wrap gap-2">
          {sizesForColor.map((variant) => (
            <button
              key={variant.id}
              type="button"
              aria-pressed={variant.id === selectedVariant?.id}
              onClick={() => setSelectedVariantId(variant.id)}
              className={cn(
                "h-9 min-w-12 cursor-pointer rounded-3xl border px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                variant.id === selectedVariant?.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-transparent text-foreground hover:bg-muted"
              )}
            >
              {variant.size}
            </button>
          ))}
        </div>
      </div>

      {canUseCustomerActions ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            disabled={!canAddToCart}
            onClick={handleAddToCart}
            className="cursor-pointer sm:flex-1"
          >
            <ShoppingCartIcon data-icon="inline-start" />
            Add to Cart
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            disabled={isPending}
            onClick={handleWishlistToggle}
            className="cursor-pointer"
          >
            {isPending ? <Spinner /> : <HeartIcon />}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2 rounded-3xl border border-border p-4 text-sm text-muted-foreground">
          {userRole ? (
            <p>Store team accounts can browse products but cannot shop.</p>
          ) : (
            <>
              <p>Sign in as a customer to add this item to your cart.</p>
              <Button asChild variant="outline" className="w-fit cursor-pointer">
                <Link href="/sign-in">Sign in</Link>
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function StockLabel({
  variant,
}: {
  variant: PublicProductDetail["variants"][number] | null;
}) {
  if (!variant) {
    return <p className="text-sm text-stock-out">Unavailable</p>;
  }

  if (variant.stock === 0) {
    return <p className="text-sm text-stock-out">Out of stock</p>;
  }

  if (variant.stock <= variant.lowStockThreshold) {
    return <p className="text-sm text-stock-low">Low stock</p>;
  }

  return <p className="text-sm text-stock-ok">In stock</p>;
}
