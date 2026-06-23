"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { useQueryStates } from "nuqs";
import { SearchIcon } from "lucide-react";

import { FilterPill } from "@/components/shop/category/filter-pill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PublicProductFilters } from "@/lib/db/queries/product.queries";
import { productSearchParamsParsers } from "@/lib/search-params/product.search-params";
import { formatCents } from "@/lib/utils/format";

type FilterBarProps = {
  filters: PublicProductFilters;
  showSearch?: boolean;
};

const controlClassName =
  "h-9 rounded-3xl border border-transparent bg-transparent px-3 py-1 text-sm text-foreground shadow-none outline-none transition-[color,box-shadow,background-color] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

const sortControlClassName = controlClassName.replace(
  "bg-transparent",
  "bg-input/50"
);

export function FilterBar({ filters, showSearch = true }: FilterBarProps) {
  const [query, setQuery] = useQueryStates(productSearchParamsParsers, {
    shallow: false,
  });
  const [searchValue, setSearchValue] = useState(query.q);
  const [minPriceValue, setMinPriceValue] = useState(
    centsToDollarInput(query.minPrice)
  );
  const [maxPriceValue, setMaxPriceValue] = useState(
    centsToDollarInput(query.maxPrice)
  );

  useEffect(() => {
    if (!showSearch) return;

    const nextValue = searchValue.trim();
    if (nextValue === query.q) return;

    const timeout = window.setTimeout(() => {
      void setQuery({ q: nextValue || null, page: null });
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [query.q, searchValue, setQuery, showSearch]);

  const activePills = useMemo(
    () =>
      buildActivePills({
        brand: query.brand,
        size: query.size,
        color: query.color,
        minPrice: query.minPrice,
        maxPrice: query.maxPrice,
        q: query.q,
        filters,
        includeSearch: showSearch,
      }),
    [
      filters,
      query.brand,
      query.color,
      query.maxPrice,
      query.minPrice,
      query.q,
      query.size,
      showSearch,
    ]
  );

  function handleSortChange(value: string) {
    const [sort, order] = value.split(":");
    void setQuery({
      sort: sort ?? "createdAt",
      order: order ?? "desc",
      page: null,
    });
  }

  function handlePriceCommit(kind: "minPrice" | "maxPrice", value: string) {
    const cents = dollarInputToCents(value);
    void setQuery({ [kind]: cents, page: null });
  }

  function handleRemovePill(key: ActivePill["key"]) {
    if (key === "q") setSearchValue("");
    if (key === "minPrice") setMinPriceValue("");
    if (key === "maxPrice") setMaxPriceValue("");
    void setQuery({ [key]: null, page: null });
  }

  function handleClearAll() {
    setSearchValue("");
    setMinPriceValue("");
    setMaxPriceValue("");
    void setQuery({
      ...(showSearch && { q: null }),
      brand: null,
      size: null,
      color: null,
      minPrice: null,
      maxPrice: null,
      page: null,
    });
  }

  function handlePriceKeyDown(
    event: React.KeyboardEvent<HTMLInputElement>,
    kind: "minPrice" | "maxPrice"
  ) {
    if (event.key !== "Enter") return;
    event.currentTarget.blur();
    handlePriceCommit(kind, event.currentTarget.value);
  }

  const hasActiveFilters = activePills.length > 0;

  return (
    <section className="flex flex-col gap-3" aria-label="Product filters">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          {showSearch && (
            <div className="relative min-w-56 flex-1 sm:max-w-80">
              <SearchIcon
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className="border-transparent bg-transparent pl-9"
              />
            </div>
          )}
          <select
            value={query.brand ?? ""}
            onChange={(event) =>
              void setQuery({ brand: event.target.value || null, page: null })
            }
            className={controlClassName}
            aria-label="Filter by brand"
          >
            <option value="">All brands</option>
            {filters.brands.map((brand) => (
              <option key={brand.slug} value={brand.slug}>
                {brand.name}
              </option>
            ))}
          </select>
          <select
            value={query.size ?? ""}
            onChange={(event) =>
              void setQuery({ size: event.target.value || null, page: null })
            }
            className={controlClassName}
            aria-label="Filter by size"
          >
            <option value="">All sizes</option>
            {filters.sizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <select
            value={query.color ?? ""}
            onChange={(event) =>
              void setQuery({ color: event.target.value || null, page: null })
            }
            className={controlClassName}
            aria-label="Filter by color"
          >
            <option value="">All colors</option>
            {filters.colors.map((color) => (
              <option key={color} value={color}>
                {color}
              </option>
            ))}
          </select>
          <Input
            type="number"
            min="0"
            inputMode="decimal"
            value={minPriceValue}
            onChange={(event) => setMinPriceValue(event.target.value)}
            onBlur={(event) =>
              handlePriceCommit("minPrice", event.target.value)
            }
            onKeyDown={(event) => handlePriceKeyDown(event, "minPrice")}
            placeholder="Min $"
            aria-label="Minimum price"
            className="w-24 border-transparent bg-transparent"
          />
          <Input
            type="number"
            min="0"
            inputMode="decimal"
            value={maxPriceValue}
            onChange={(event) => setMaxPriceValue(event.target.value)}
            onBlur={(event) =>
              handlePriceCommit("maxPrice", event.target.value)
            }
            onKeyDown={(event) => handlePriceKeyDown(event, "maxPrice")}
            placeholder="Max $"
            aria-label="Maximum price"
            className="w-24 border-transparent bg-transparent"
          />
        </div>
        <select
          value={`${query.sort}:${query.order}`}
          onChange={(event) => handleSortChange(event.target.value)}
          className={sortControlClassName}
          aria-label="Sort products"
        >
          <option value="createdAt:desc">Newest</option>
          <option value="price:asc">Price Low-High</option>
          <option value="price:desc">Price High-Low</option>
          <option value="name:asc">Name A-Z</option>
        </select>
      </div>
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          {activePills.map((pill) => (
            <FilterPill
              key={pill.key}
              label={pill.label}
              onRemove={() => handleRemovePill(pill.key)}
            />
          ))}
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={handleClearAll}
            className="cursor-pointer px-2"
          >
            Clear all
          </Button>
        </div>
      )}
    </section>
  );
}

type ActivePill = {
  key: "q" | "brand" | "size" | "color" | "minPrice" | "maxPrice";
  label: string;
};

function buildActivePills(params: {
  q: string;
  brand: string | null;
  size: string | null;
  color: string | null;
  minPrice: number | null;
  maxPrice: number | null;
  filters: PublicProductFilters;
  includeSearch: boolean;
}): ActivePill[] {
  const brandName =
    params.filters.brands.find((brand) => brand.slug === params.brand)?.name ??
    params.brand;
  const pills: ActivePill[] = [];

  if (params.includeSearch && params.q) {
    pills.push({ key: "q", label: `Search: ${params.q}` });
  }
  if (params.brand && brandName) {
    pills.push({ key: "brand", label: `Brand: ${brandName}` });
  }
  if (params.size) pills.push({ key: "size", label: `Size: ${params.size}` });
  if (params.color) {
    pills.push({ key: "color", label: `Color: ${params.color}` });
  }
  if (params.minPrice !== null) {
    pills.push({
      key: "minPrice",
      label: `Min: ${formatCents(params.minPrice)}`,
    });
  }
  if (params.maxPrice !== null) {
    pills.push({
      key: "maxPrice",
      label: `Max: ${formatCents(params.maxPrice)}`,
    });
  }

  return pills;
}

function centsToDollarInput(cents: number | null): string {
  if (cents === null) return "";
  return String(cents / 100);
}

function dollarInputToCents(value: string): number | null {
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100);
}
