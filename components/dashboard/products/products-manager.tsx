"use client";

import Link from "next/link";
import { useState } from "react";
import { PlusIcon } from "lucide-react";

import type { ProductRow } from "@/lib/db/queries/product.queries";
import { Button } from "@/components/ui/button";
import { DeleteProductDialog } from "@/components/dashboard/products/delete-product-dialog";
import { ProductsTable } from "@/components/dashboard/products/products-table";

interface ProductsManagerProps {
  products: ProductRow[];
  role: "admin" | "staff";
}

export function ProductsManager({ products, role }: ProductsManagerProps) {
  const [deleteTarget, setDeleteTarget] = useState<ProductRow | null>(null);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-muted-foreground">
          Create and maintain the products customers discover across categories,
          brands, and collections.
        </p>
        <Button asChild className="w-full cursor-pointer sm:w-auto">
          <Link href="/dashboard/products/new">
            <PlusIcon data-icon="inline-start" />
            Add Product
          </Link>
        </Button>
      </div>

      <ProductsTable data={products} role={role} onDelete={setDeleteTarget} />

      <DeleteProductDialog
        target={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      />
    </section>
  );
}
