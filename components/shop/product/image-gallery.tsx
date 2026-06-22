"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";

import type { PublicProductDetail } from "@/lib/db/queries/product.queries";
import { cn } from "@/lib/utils";

type ImageGalleryProps = {
  product: PublicProductDetail;
};

export function ImageGallery({ product }: ImageGalleryProps) {
  const [selectedImageId, setSelectedImageId] = useState(
    product.images[0]?.id ?? null
  );
  const selectedImage =
    product.images.find((image) => image.id === selectedImageId) ??
    product.images[0] ??
    null;

  return (
    <section className="flex flex-col gap-3" aria-label="Product images">
      <div className="relative flex aspect-4/5 overflow-hidden rounded-3xl border border-border bg-muted">
        {selectedImage ? (
          <Image
            src={selectedImage.url}
            alt={selectedImage.alt ?? product.name}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            unoptimized
            className="object-cover"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-3 p-6 text-center text-muted-foreground">
            <ImageIcon aria-hidden="true" />
            <span className="text-xs font-medium uppercase">
              {product.brandName}
            </span>
          </div>
        )}
      </div>
      {product.images.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {product.images.map((image) => {
            const isSelected = image.id === selectedImage?.id;

            return (
              <button
                key={image.id}
                type="button"
                aria-label={`View ${image.alt ?? product.name}`}
                aria-pressed={isSelected}
                onClick={() => setSelectedImageId(image.id)}
                className={cn(
                  "relative aspect-4/5 w-20 shrink-0 cursor-pointer overflow-hidden rounded-2xl border bg-muted transition-colors",
                  isSelected ? "border-primary" : "border-border"
                )}
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="80px"
                  unoptimized
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
