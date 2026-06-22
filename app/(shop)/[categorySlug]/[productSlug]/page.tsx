import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ImageGallery } from "@/components/shop/product/image-gallery";
import { ProductPurchasePanel } from "@/components/shop/product/product-purchase-panel";
import { ProductTabs } from "@/components/shop/product/product-tabs";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { getSession } from "@/lib/auth/auth";
import {
  getCustomerProductState,
  getPublicProductBySlug,
} from "@/lib/db/queries/product.queries";
import { getApprovedReviews } from "@/lib/db/queries/review.queries";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";
import { buildProductJsonLd } from "@/lib/seo/jsonld";
import { buildProductMetadata } from "@/lib/seo/metadata";

type ProductPageProps = {
  params: Promise<{
    categorySlug: string;
    productSlug: string;
  }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { categorySlug, productSlug } = await params;
  const [product, branding] = await Promise.all([
    getPublicProductBySlug(categorySlug, productSlug),
    getStoreBranding(),
  ]);

  if (!product) {
    return {
      title: `Product not found | ${branding.name}`,
    };
  }

  return buildProductMetadata(product, branding);
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { categorySlug, productSlug } = await params;
  const product = await getPublicProductBySlug(categorySlug, productSlug);

  if (!product) notFound();

  const session = await getSession();
  const customerId =
    session?.user.role === "customer" ? session.user.id : undefined;
  const [reviews, customerState, branding] = await Promise.all([
    getApprovedReviews(product.id),
    getCustomerProductState(product.id, customerId),
    getStoreBranding(),
  ]);
  const jsonLd = buildProductJsonLd(product, branding);

  return (
    <main className="flex flex-col gap-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {product.breadcrumb.map((item) => (
            <Fragment key={item.slug}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href={`/${item.slug}`}>{item.name}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </Fragment>
          ))}
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{product.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <section className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <ImageGallery product={product} />
        <ProductPurchasePanel
          product={product}
          customerState={customerState}
          userRole={session?.user.role}
        />
      </section>

      <ProductTabs
        product={product}
        reviews={reviews}
        customerState={customerState}
        userRole={session?.user.role}
      />

      <script
        type="application/ld+json"
        // JSON-LD is generated from trusted server-side product fields.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}
