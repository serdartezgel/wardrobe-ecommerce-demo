"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon, ImageUpIcon, PackageIcon, SaveIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  createCollection,
  updateCollection,
} from "@/lib/db/actions/collection.action";
import type {
  CollectionProductOption,
  CollectionRow,
} from "@/lib/db/queries/collection.queries";
import { slugify } from "@/lib/utils/url";
import {
  collectionFormSchema,
  type CollectionFormInput,
} from "@/lib/validations/collection.validation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export type CollectionDialogMode =
  | { type: "create" }
  | { type: "edit"; collection: CollectionRow }
  | null;

interface CollectionFormDialogProps {
  mode: CollectionDialogMode;
  products: CollectionProductOption[];
  onOpenChange: (open: boolean) => void;
}

function getProductSearchText(product: CollectionProductOption): string {
  return [
    product.name,
    product.slug,
    product.brandName,
    product.categoryName,
  ].join(" ");
}

export function CollectionFormDialog({
  mode,
  products,
  onOpenChange,
}: CollectionFormDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSlugDirty, setIsSlugDirty] = useState(false);
  const [coverPreview, setCoverPreview] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const collection = mode?.type === "edit" ? mode.collection : null;
  const form = useForm<CollectionFormInput>({
    resolver: zodResolver(collectionFormSchema),
    values: {
      id: collection?.id,
      name: collection?.name ?? "",
      slug: collection?.slug ?? "",
      description: collection?.description ?? "",
      coverFile: undefined,
      isActive: collection?.isActive ?? true,
      productIds: collection?.productIds ?? [],
    },
  });
  const filteredProducts = useMemo(() => {
    const search = productSearch.trim().toLowerCase();

    if (!search) return products;

    return products.filter((product) =>
      getProductSearchText(product).toLowerCase().includes(search)
    );
  }, [productSearch, products]);

  function handleSubmit(values: CollectionFormInput) {
    const submit = collection
      ? updateCollection({
          ...values,
          id: collection.id,
        })
      : createCollection(values);

    startTransition(async () => {
      const result = await submit;

      if (result.success) {
        toast.success(
          collection ? "Collection updated." : "Collection created."
        );
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error(result.error.message);
      }
    });
  }

  function handleDialogOpenChange(open: boolean) {
    if (!open) {
      setIsSlugDirty(false);
      setCoverPreview("");
      setProductSearch("");
    }
    onOpenChange(open);
  }

  return (
    <Dialog open={mode !== null} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {collection ? "Edit Collection" : "Add Collection"}
          </DialogTitle>
          <DialogDescription>
            Configure collection details and curate its product grid.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-6"
        >
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    {...field}
                    onChange={(event) => {
                      field.onChange(event);
                      if (!isSlugDirty) {
                        form.setValue("slug", slugify(event.target.value), {
                          shouldValidate: true,
                        });
                      }
                    }}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="slug"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Slug</FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    {...field}
                    onChange={(event) => {
                      setIsSlugDirty(true);
                      field.onChange(slugify(event.target.value));
                    }}
                  />
                  <FieldDescription>
                    Used by the future collection storefront page.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                  <textarea
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    className="min-h-24 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="coverFile"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Cover Image</FieldLabel>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex size-24 items-center justify-center overflow-hidden rounded-3xl border border-border bg-muted">
                      {coverPreview || collection?.coverImageUrl ? (
                        <Image
                          src={coverPreview || collection?.coverImageUrl || ""}
                          alt="Collection cover preview"
                          width={96}
                          height={96}
                          unoptimized
                          className="size-full object-cover"
                        />
                      ) : (
                        <ImageUpIcon className="text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex w-80 max-w-full flex-col gap-2">
                      <Input
                        id={field.name}
                        name={field.name}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        ref={field.ref}
                        className="sr-only"
                        aria-invalid={fieldState.invalid}
                        onBlur={field.onBlur}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          field.onChange(file);
                          setCoverPreview(
                            file ? URL.createObjectURL(file) : ""
                          );
                        }}
                      />
                      <Button
                        asChild
                        className="w-full cursor-pointer justify-start"
                        variant="outline"
                      >
                        <label htmlFor={field.name}>
                          <ImageUpIcon data-icon="inline-start" />
                          Choose Cover
                        </label>
                      </Button>
                    </div>
                  </div>
                  <FieldDescription>
                    JPG, PNG, or WebP. Upload requires configured R2 storage.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="isActive"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  orientation="horizontal"
                  data-invalid={fieldState.invalid}
                >
                  <input
                    id={field.name}
                    type="checkbox"
                    checked={field.value}
                    aria-invalid={fieldState.invalid}
                    className="size-4 rounded border-input accent-primary"
                    onBlur={field.onBlur}
                    onChange={(event) => field.onChange(event.target.checked)}
                  />
                  <div className="flex flex-col gap-1">
                    <FieldLabel htmlFor={field.name}>Active</FieldLabel>
                    <FieldDescription>
                      Active collections can be used by storefront pages.
                    </FieldDescription>
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="productIds"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex flex-col gap-1">
                      <FieldLabel>Products</FieldLabel>
                      <FieldDescription>
                        Select published products for this collection.
                      </FieldDescription>
                    </div>
                    <Badge variant="secondary">
                      {field.value.length.toLocaleString("en-US")} selected
                    </Badge>
                  </div>
                  <Input
                    value={productSearch}
                    placeholder="Search products..."
                    aria-label="Search products"
                    onChange={(event) => setProductSearch(event.target.value)}
                  />
                  <div className="max-h-80 overflow-y-auto rounded-3xl border border-border">
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((product) => {
                        const isSelected = field.value.includes(product.id);

                        return (
                          <label
                            key={product.id}
                            className="flex cursor-pointer items-center gap-3 border-b border-border p-3 last:border-b-0 hover:bg-muted/50"
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              className="sr-only"
                              onChange={(event) => {
                                const nextValue = event.target.checked
                                  ? [...field.value, product.id]
                                  : field.value.filter(
                                      (productId) => productId !== product.id
                                    );
                                field.onChange(nextValue);
                              }}
                            />
                            <div className="flex size-12 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted">
                              {product.imageUrl ? (
                                <Image
                                  src={product.imageUrl}
                                  alt={`${product.name} thumbnail`}
                                  width={48}
                                  height={48}
                                  unoptimized
                                  className="size-full object-cover"
                                />
                              ) : (
                                <PackageIcon
                                  className="text-muted-foreground"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-medium">
                                {product.name}
                              </div>
                              <div className="truncate text-xs text-muted-foreground">
                                {product.brandName} / {product.categoryName}
                              </div>
                            </div>
                            {isSelected && (
                              <span className="rounded-full bg-primary/10 p-2 text-primary">
                                <CheckIcon aria-hidden="true" />
                              </span>
                            )}
                          </label>
                        );
                      })
                    ) : (
                      <p className="py-8 text-center text-sm text-muted-foreground">
                        No products found.
                      </p>
                    )}
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="cursor-pointer"
            >
              {isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <SaveIcon data-icon="inline-start" />
              )}
              {collection ? "Save Collection" : "Create Collection"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
