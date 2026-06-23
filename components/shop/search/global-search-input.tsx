"use client";

import Image from "next/image";
import Link from "next/link";
import { ImageIcon, SearchIcon } from "lucide-react";
import { FormEvent, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loadGlobalSearchSuggestions } from "@/lib/db/actions/search.action";
import type { GlobalSearchSuggestion } from "@/lib/db/queries/search.queries";
import { formatCents } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

type GlobalSearchInputProps = {
  initialQuery?: string;
  autoFocus?: boolean;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  onSearch?: () => void;
};

export function GlobalSearchInput({
  initialQuery = "",
  autoFocus,
  placeholder = "Search products and brands",
  className,
  inputClassName,
  onSearch,
}: GlobalSearchInputProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const requestIdRef = useRef(0);
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<GlobalSearchSuggestion[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!autoFocus) return;

    const timeout = window.setTimeout(() => inputRef.current?.focus(), 80);

    return () => window.clearTimeout(timeout);
  }, [autoFocus]);

  useEffect(() => {
    const trimmedQuery = query.trim();
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    if (!trimmedQuery) {
      return;
    }

    const timeout = window.setTimeout(() => {
      startTransition(async () => {
        const result = await loadGlobalSearchSuggestions({
          query: trimmedQuery,
        });

        if (requestId !== requestIdRef.current) return;

        setSuggestions(result.success ? result.data : []);
      });
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [query]);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const trimmedQuery = query.trim();

    if (!trimmedQuery) return;

    setIsFocused(false);
    setSuggestions([]);
    onSearch?.();
    router.push(`/search?q=${encodeURIComponent(trimmedQuery)}`);
  }

  function handleQueryChange(value: string): void {
    setQuery(value);

    if (!value.trim()) {
      setSuggestions([]);
    }
  }

  const shouldShowSuggestions = isFocused && query.trim().length > 0;
  const canSearch = query.trim().length > 0;

  return (
    <form
      role="search"
      className={cn("relative flex w-full items-center gap-3", className)}
      onSubmit={handleSubmit}
    >
      <div className="relative min-w-0 flex-1">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          ref={inputRef}
          name="q"
          type="search"
          value={query}
          onChange={(event) => handleQueryChange(event.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            window.setTimeout(() => setIsFocused(false), 120);
          }}
          placeholder={placeholder}
          aria-label="Search products"
          autoComplete="off"
          className={cn("h-12 pl-9 text-base", inputClassName)}
        />
        {shouldShowSuggestions && (
          <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-3xl border border-border bg-popover shadow-lg">
            <div className="flex flex-col">
              {suggestions.map((product) => (
                <Link
                  key={product.id}
                  href={`/${product.categorySlug}/${product.slug}`}
                  className="flex min-w-0 items-center gap-3 border-b border-border px-3 py-3 last:border-b-0 hover:bg-muted"
                >
                  <SuggestionImage product={product} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-xs font-medium uppercase text-muted-foreground">
                      {product.brandName}
                    </span>
                    <span className="truncate font-heading text-sm font-semibold text-popover-foreground">
                      {product.name}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-medium text-foreground">
                    {product.minPriceCents === null
                      ? "No price"
                      : formatCents(product.minPriceCents)}
                  </span>
                </Link>
              ))}
              {suggestions.length === 0 && !isPending && (
                <p className="px-3 py-4 text-sm text-muted-foreground">
                  No matching products.
                </p>
              )}
              {isPending && (
                <p className="px-3 py-4 text-sm text-muted-foreground">
                  Searching...
                </p>
              )}
            </div>
          </div>
        )}
      </div>
      <Button
        type="submit"
        className="shrink-0 cursor-pointer"
        disabled={!canSearch}
      >
        <SearchIcon data-icon="inline-start" />
        Search
      </Button>
    </form>
  );
}

function SuggestionImage({ product }: { product: GlobalSearchSuggestion }) {
  return (
    <span className="relative flex size-14 shrink-0 overflow-hidden rounded-2xl border border-border bg-muted">
      {product.imageUrl ? (
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="56px"
          unoptimized
          className="object-cover"
        />
      ) : (
        <span className="flex size-full items-center justify-center text-muted-foreground">
          <ImageIcon aria-hidden="true" />
        </span>
      )}
    </span>
  );
}
