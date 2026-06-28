import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductGrid } from "@/components/shop/category/product-grid";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { getPublicCollectionBySlug } from "@/lib/db/queries/collection.queries";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";
import { buildCollectionMetadata } from "@/lib/seo/metadata";

type CollectionPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [collection, branding] = await Promise.all([
    getPublicCollectionBySlug(slug),
    getStoreBranding(),
  ]);

  if (!collection) {
    return {
      title: "Collection not found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return buildCollectionMetadata(collection, branding);
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;
  const collection = await getPublicCollectionBySlug(slug);

  if (!collection) notFound();

  return (
    <main className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <span>Collections</span>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{collection.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <section className="relative flex min-h-80 overflow-hidden rounded-3xl border border-border bg-muted md:min-h-105">
          {collection.coverImageUrl ? (
            <Image
              src={collection.coverImageUrl}
              alt={collection.name}
              fill
              priority
              sizes="(min-width: 1536px) 1472px, 100vw"
              unoptimized
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-primary/10" />
          )}
          <div className="absolute inset-0 bg-background/70" />
          <div className="relative flex max-w-3xl flex-col justify-end gap-3 p-6 md:p-8">
            <p className="text-xs font-medium uppercase text-primary">
              Curated Collection
            </p>
            <h1 className="font-heading text-3xl font-bold text-foreground md:text-4xl">
              {collection.name}
            </h1>
          </div>
        </section>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <h2 className="font-heading text-2xl font-bold text-foreground">
            {collection.name}
          </h2>
          {collection.description && (
            <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
              {collection.description}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            {collection.productCount.toLocaleString("en-US")} products
          </p>
        </div>
      </section>

      <ProductGrid
        products={collection.products}
        emptyMessage="No products are assigned to this collection yet."
      />
    </main>
  );
}
