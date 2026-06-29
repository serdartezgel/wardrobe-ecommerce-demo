import type { Metadata } from "next";

import { ProductForm } from "@/components/dashboard/products/product-form";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import { getProductFormOptions } from "@/lib/db/queries/product.queries";

export const metadata: Metadata = {
  title: "New Product",
};

export default async function NewProductPage() {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");

  const options = await getProductFormOptions();

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Add Product</h1>
        <p className="text-sm text-muted-foreground">
          Create a catalog product with variants, pricing, and product images.
        </p>
      </div>

      <ProductForm mode="create" options={options} />
    </main>
  );
}
