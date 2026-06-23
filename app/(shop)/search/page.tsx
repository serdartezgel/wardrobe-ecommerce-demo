import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { SearchParams } from "nuqs/server";

import { FilterBar } from "@/components/shop/category/filter-bar";
import { ProductGrid } from "@/components/shop/category/product-grid";
import { SearchPagination } from "@/components/shop/search/search-pagination";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  getSearchProductFilters,
  searchProducts,
} from "@/lib/db/queries/search.queries";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";
import { searchSearchParamsCache } from "@/lib/search-params/search.search-params";

type SearchPageProps = {
  searchParams: Promise<SearchParams>;
};

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const [branding, parsedParams] = await Promise.all([
    getStoreBranding(),
    searchSearchParamsCache.parse(searchParams),
  ]);
  const query = parsedParams.q.trim();
  const title = query
    ? `Search results for "${query}" | ${branding.name}`
    : `Search | ${branding.name}`;

  return {
    title,
    description: `Search active products and brands from ${branding.name}.`,
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const parsedParams = await searchSearchParamsCache.parse(searchParams);
  const query = parsedParams.q.trim();

  if (!query) redirect("/");

  const [filters, products] = await Promise.all([
    getSearchProductFilters(),
    searchProducts(parsedParams),
  ]);
  const heading = query ? `Results for "${query}"` : "Search";
  const emptyMessage = query
    ? `No results found for "${query}".`
    : "No products found.";

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Search</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl font-bold text-foreground">
            {heading}
          </h1>
          <p className="text-sm text-muted-foreground">
            {products.totalItems.toLocaleString("en-US")} products
          </p>
        </div>
      </div>
      <FilterBar filters={filters} showSearch={false} />
      <ProductGrid products={products.data} emptyMessage={emptyMessage} />
      <SearchPagination
        basePath="/search"
        params={parsedParams}
        totalItems={products.totalItems}
        isNext={products.isNext}
      />
    </main>
  );
}
