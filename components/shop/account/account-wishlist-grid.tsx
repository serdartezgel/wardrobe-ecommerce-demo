"use client";

import Image from "next/image";
import Link from "next/link";
import { HeartOffIcon, ImageIcon, ShoppingCartIcon } from "lucide-react";
import { useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { toast } from "sonner";

import { removeFromWishlist } from "@/lib/db/actions/account.action";
import type { CustomerWishlistItem } from "@/lib/db/queries/account.queries";
import { formatCents } from "@/lib/utils/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

interface AccountWishlistGridProps {
  items: CustomerWishlistItem[];
}

export function AccountWishlistGrid({ items }: AccountWishlistGridProps) {
  if (items.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        Your wishlist is empty.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <WishlistCard key={item.id} item={item} />
      ))}
    </div>
  );
}

function WishlistCard({ item }: { item: CustomerWishlistItem }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const productHref = `/${item.categorySlug}/${item.slug}`;

  function handleRemove(): void {
    startTransition(async () => {
      const result = await removeFromWishlist({ productId: item.productId });

      if (result.success) {
        toast.success("Removed from wishlist.");
        router.refresh();
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Card className="py-0">
      <CardContent className="flex h-full flex-col gap-3 p-3">
        <Link
          href={productHref}
          className="group flex min-w-0 flex-1 flex-col gap-3"
        >
          <div className="aspect-4/5 overflow-hidden rounded-3xl border border-border bg-muted">
            {item.imageUrl ? (
              <Image
                src={item.imageUrl}
                alt={item.name}
                width={360}
                height={450}
                unoptimized
                className="size-full object-cover transition-transform group-hover:scale-105"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <ImageIcon aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex items-start justify-between gap-2">
              <p className="truncate text-xs font-medium uppercase text-muted-foreground">
                {item.brandName}
              </p>
              {item.totalStock === 0 && (
                <Badge
                  variant="outline"
                  className="border-transparent bg-stock-out-subtle text-stock-out"
                >
                  Out
                </Badge>
              )}
            </div>
            <h2 className="line-clamp-2 font-heading text-base font-semibold text-foreground">
              {item.name}
            </h2>
            <p className="text-sm font-medium text-foreground">
              {item.minPriceCents === null
                ? "No price"
                : formatCents(item.minPriceCents)}
            </p>
          </div>
        </Link>
        <div className="flex flex-col gap-2">
          <Button asChild className="cursor-pointer">
            <Link href={productHref}>
              <ShoppingCartIcon data-icon="inline-start" />
              Choose Options
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer"
            disabled={isPending}
            onClick={handleRemove}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <HeartOffIcon data-icon="inline-start" />
            )}
            Remove
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
