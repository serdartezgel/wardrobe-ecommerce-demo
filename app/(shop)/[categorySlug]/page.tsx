import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { SearchParams } from "nuqs/server";

import { CategoryPagination } from "@/components/shop/category/category-pagination";
import { FilterBar } from "@/components/shop/category/filter-bar";
import { ProductGrid } from "@/components/shop/category/product-grid";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { getPublicCategoryBySlug } from "@/lib/db/queries/category.queries";
import {
  getPublicProductFilters,
  getPublicProducts,
} from "@/lib/db/queries/product.queries";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";
import { buildCategoryMetadata } from "@/lib/seo/metadata";
import { productSearchParamsCache } from "@/lib/search-params/product.search-params";

type CategoryPageProps = {
  params: Promise<{ categorySlug: string }>;
  searchParams: Promise<SearchParams>;
};

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { categorySlug } = await params;
  const [category, branding] = await Promise.all([
    getPublicCategoryBySlug(categorySlug),
    getStoreBranding(),
  ]);

  if (!category) {
    return {
      title: "Category not found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return buildCategoryMetadata(category, branding);
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const [{ categorySlug }, parsedParams] = await Promise.all([
    params,
    productSearchParamsCache.parse(searchParams),
  ]);
  const category = await getPublicCategoryBySlug(categorySlug);

  if (!category) notFound();

  const [filters, products] = await Promise.all([
    getPublicProductFilters(category.descendantIds),
    getPublicProducts(category.descendantIds, parsedParams),
  ]);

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
            {category.breadcrumb.map((item, index) => {
              const isCurrent = index === category.breadcrumb.length - 1;

              return (
                <Fragment key={item.slug}>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    {isCurrent ? (
                      <BreadcrumbPage>{item.name}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link href={`/${item.slug}`}>{item.name}</Link>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl font-bold text-foreground">
            {category.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {products.totalItems.toLocaleString("en-US")} products
          </p>
        </div>
      </div>
      <FilterBar filters={filters} />
      <ProductGrid products={products.data} />
      <CategoryPagination
        basePath={`/${category.slug}`}
        params={parsedParams}
        totalItems={products.totalItems}
        isNext={products.isNext}
      />
    </main>
  );
}
