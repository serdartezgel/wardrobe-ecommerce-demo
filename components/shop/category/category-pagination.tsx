import Link from "next/link";
import type React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  productSearchParamsSerializer,
  type ProductSearchParams,
} from "@/lib/search-params/product.search-params";
import { cn } from "@/lib/utils";

type CategoryPaginationProps = {
  basePath: string;
  params: ProductSearchParams;
  totalItems: number;
  isNext: boolean;
};

export function CategoryPagination({
  basePath,
  params,
  totalItems,
  isNext,
}: CategoryPaginationProps) {
  const limit = params.limit === 48 ? 48 : 24;
  const page = params.page > 0 ? params.page : 1;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const pages = getVisiblePages(page, totalPages);

  return (
    <nav
      aria-label="Category pagination"
      className="flex flex-wrap items-center justify-center gap-2"
    >
      <PaginationLink
        href={buildPageHref(basePath, params, page - 1)}
        disabled={page <= 1}
        label="Previous page"
      >
        <ChevronLeftIcon data-icon="inline-start" />
        Previous
      </PaginationLink>
      {pages.map((pageNumber) => (
        <PaginationLink
          key={pageNumber}
          href={buildPageHref(basePath, params, pageNumber)}
          aria-current={pageNumber === page ? "page" : undefined}
          active={pageNumber === page}
          label={`Page ${pageNumber}`}
        >
          {pageNumber.toLocaleString("en-US")}
        </PaginationLink>
      ))}
      <PaginationLink
        href={buildPageHref(basePath, params, page + 1)}
        disabled={!isNext}
        label="Next page"
      >
        Next
        <ChevronRightIcon data-icon="inline-end" />
      </PaginationLink>
    </nav>
  );
}

type PaginationLinkProps = {
  href: string;
  children: React.ReactNode;
  label: string;
  disabled?: boolean;
  active?: boolean;
  "aria-current"?: "page";
};

function PaginationLink({
  href,
  children,
  label,
  disabled,
  active,
  "aria-current": ariaCurrent,
}: PaginationLinkProps) {
  if (disabled) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled
        aria-label={label}
      >
        {children}
      </Button>
    );
  }

  return (
    <Button
      asChild
      variant={active ? "default" : "outline"}
      size="sm"
      className={cn("cursor-pointer", active && "pointer-events-none")}
      aria-label={label}
      aria-current={ariaCurrent}
    >
      <Link href={href}>{children}</Link>
    </Button>
  );
}

function buildPageHref(
  basePath: string,
  params: ProductSearchParams,
  page: number
): string {
  return productSearchParamsSerializer(basePath, {
    ...params,
    page: page <= 1 ? null : page,
  });
}

function getVisiblePages(currentPage: number, totalPages: number): number[] {
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, start + 4);
  const adjustedStart = Math.max(1, end - 4);

  return Array.from(
    { length: end - adjustedStart + 1 },
    (_, index) => adjustedStart + index
  );
}
