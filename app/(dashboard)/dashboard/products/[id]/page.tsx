import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductForm } from "@/components/dashboard/products/product-form";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import {
  getProductById,
  getProductFormOptions,
} from "@/lib/db/queries/product.queries";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Edit Product",
};

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const { id } = await params;
  const [product, options] = await Promise.all([
    getProductById(id),
    getProductFormOptions(),
  ]);

  if (!product) notFound();

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Edit Product</h1>
        <p className="text-sm text-muted-foreground">
          Update product details, variants, images, and publication state.
        </p>
      </div>

      <ProductForm mode="edit" options={options} product={product} />
    </main>
  );
}
