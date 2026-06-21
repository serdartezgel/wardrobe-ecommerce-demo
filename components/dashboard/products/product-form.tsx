"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ImageUpIcon,
  PlusIcon,
  SaveIcon,
  SendIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  createProduct,
  updateProduct,
} from "@/lib/db/actions/product.action";
import type {
  ProductDetail,
  ProductFormOptions,
} from "@/lib/db/queries/product.queries";
import { slugify } from "@/lib/utils/url";
import {
  productFormSchema,
  type ProductFormInput,
} from "@/lib/validations/product.validation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

interface ProductFormProps {
  mode: "create" | "edit";
  options: ProductFormOptions;
  product?: ProductDetail;
}

type RetainedImage = ProductDetail["images"][number];

const nativeControlClassName =
  "rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

const nativeSelectClassName =
  "h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

function getInitialValues(
  mode: ProductFormProps["mode"],
  product?: ProductDetail
): ProductFormInput {
  return {
    id: product?.id,
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    details: product?.details ?? "",
    categoryId: product?.categoryId ?? "",
    brandId: product?.brandId ?? "",
    isActive: product?.isActive ?? true,
    isPublished: product?.isPublished ?? false,
    isFeatured: product?.isFeatured ?? false,
    existingImageIds: product?.images.map((image) => image.id) ?? [],
    imageFiles: [],
    variants:
      product?.variants.map((variant) => ({
        id: variant.id,
        sku: variant.sku,
        size: variant.size,
        color: variant.color,
        stock: variant.stock,
        lowStockThreshold: variant.lowStockThreshold,
        priceCents: variant.priceCents,
      })) ??
      (mode === "create"
        ? [
            {
              sku: "",
              size: "",
              color: "",
              stock: 0,
              lowStockThreshold: 5,
              priceCents: 1000,
            },
          ]
        : []),
  };
}

function hasImageOrderChanged(
  originalImages: RetainedImage[],
  retainedImages: RetainedImage[]
): boolean {
  if (originalImages.length !== retainedImages.length) return true;

  return originalImages.some(
    (image, index) => retainedImages[index]?.id !== image.id
  );
}

export function ProductForm({ mode, options, product }: ProductFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSlugDirty, setIsSlugDirty] = useState(mode === "edit");
  const [retainedImages, setRetainedImages] = useState<RetainedImage[]>(
    product?.images ?? []
  );
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const initialImages = useMemo(() => product?.images ?? [], [product]);
  const form = useForm<ProductFormInput>({
    resolver: zodResolver(productFormSchema),
    defaultValues: getInitialValues(mode, product),
  });
  const variants = useFieldArray({
    control: form.control,
    name: "variants",
  });
  const imagePreviews = useMemo(
    () =>
      imageFiles.map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    [imageFiles]
  );
  const hasUnsavedChanges =
    form.formState.isDirty ||
    imageFiles.length > 0 ||
    hasImageOrderChanged(initialImages, retainedImages);

  function handleCancel(): void {
    if (hasUnsavedChanges) {
      setIsCancelDialogOpen(true);
      return;
    }

    router.push("/dashboard/products");
  }

  function handleSubmit(isPublished: boolean): void {
    void form.handleSubmit((values) => {
      const payload: ProductFormInput = {
        ...values,
        isPublished,
        existingImageIds: retainedImages.map((image) => image.id),
        imageFiles,
      };

      startTransition(async () => {
        const result =
          mode === "edit" && product
            ? await updateProduct({ ...payload, id: product.id })
            : await createProduct(payload);

        if (result.success) {
          toast.success(
            isPublished ? "Product published." : "Product saved as draft."
          );
          router.push("/dashboard/products");
          router.refresh();
        } else {
          toast.error(result.error.message);
        }
      });
    })();
  }

  function moveImage(imageId: string, direction: "up" | "down"): void {
    setRetainedImages((current) => {
      const index = current.findIndex((image) => image.id === imageId);
      const nextIndex = direction === "up" ? index - 1 : index + 1;

      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) {
        return current;
      }

      const copy = [...current];
      const currentImage = copy[index];
      copy[index] = copy[nextIndex];
      copy[nextIndex] = currentImage;
      return copy;
    });
  }

  return (
    <>
      <form className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Product Details</CardTitle>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <div className="grid gap-4 lg:grid-cols-2">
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
                              shouldDirty: true,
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
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <Controller
                  name="brandId"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>Brand</FieldLabel>
                      <select
                        id={field.name}
                        name={field.name}
                        value={field.value}
                        onBlur={field.onBlur}
                        onChange={field.onChange}
                        aria-invalid={fieldState.invalid}
                        className={nativeSelectClassName}
                      >
                        <option value="">Select brand</option>
                        {options.brands.map((brand) => (
                          <option key={brand.id} value={brand.id}>
                            {brand.name}
                          </option>
                        ))}
                      </select>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  name="categoryId"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>Leaf Category</FieldLabel>
                      <select
                        id={field.name}
                        name={field.name}
                        value={field.value}
                        onBlur={field.onBlur}
                        onChange={field.onChange}
                        aria-invalid={fieldState.invalid}
                        className={nativeSelectClassName}
                      >
                        <option value="">Select category</option>
                        {options.categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name} / {category.slug}
                          </option>
                        ))}
                      </select>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <Controller
                name="description"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                    <textarea
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      className={`${nativeControlClassName} min-h-32 resize-y`}
                      {...field}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="details"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Details</FieldLabel>
                    <textarea
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      className={`${nativeControlClassName} min-h-24 resize-y`}
                      {...field}
                    />
                    <FieldDescription>
                      Optional fabric, care, fit, or merchandising notes.
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <div className="grid gap-3 lg:grid-cols-2">
                <Controller
                  name="isActive"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                      <input
                        id={field.name}
                        name={field.name}
                        type="checkbox"
                        checked={field.value}
                        onBlur={field.onBlur}
                        onChange={(event) => field.onChange(event.target.checked)}
                        aria-invalid={fieldState.invalid}
                        className="size-4 rounded border-input accent-primary"
                      />
                      <div className="flex flex-col gap-1">
                        <FieldLabel htmlFor={field.name}>Active</FieldLabel>
                        <FieldDescription>
                          Active products can appear on the storefront after
                          publishing.
                        </FieldDescription>
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  name="isFeatured"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                      <input
                        id={field.name}
                        name={field.name}
                        type="checkbox"
                        checked={field.value}
                        onBlur={field.onBlur}
                        onChange={(event) => field.onChange(event.target.checked)}
                        aria-invalid={fieldState.invalid}
                        className="size-4 rounded border-input accent-primary"
                      />
                      <div className="flex flex-col gap-1">
                        <FieldLabel htmlFor={field.name}>Featured</FieldLabel>
                        <FieldDescription>
                          Featured products are available for homepage
                          merchandising.
                        </FieldDescription>
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Variants</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {variants.fields.map((variant, index) => (
              <div
                key={variant.id}
                className="grid gap-3 rounded-3xl border border-border p-3 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_minmax(0,0.7fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_auto]"
              >
                <Controller
                  name={`variants.${index}.sku`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>SKU</FieldLabel>
                      <Input
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        {...field}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  name={`variants.${index}.size`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>Size</FieldLabel>
                      <Input
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        {...field}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  name={`variants.${index}.color`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>Color</FieldLabel>
                      <Input
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        {...field}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  name={`variants.${index}.stock`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>Stock</FieldLabel>
                      <Input
                        id={field.name}
                        type="number"
                        min={0}
                        aria-invalid={fieldState.invalid}
                        value={field.value}
                        onBlur={field.onBlur}
                        onChange={(event) =>
                          field.onChange(event.target.valueAsNumber || 0)
                        }
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  name={`variants.${index}.lowStockThreshold`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>Low Stock</FieldLabel>
                      <Input
                        id={field.name}
                        type="number"
                        min={0}
                        aria-invalid={fieldState.invalid}
                        value={field.value}
                        onBlur={field.onBlur}
                        onChange={(event) =>
                          field.onChange(event.target.valueAsNumber || 0)
                        }
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  name={`variants.${index}.priceCents`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>Price Cents</FieldLabel>
                      <Input
                        id={field.name}
                        type="number"
                        min={1}
                        aria-invalid={fieldState.invalid}
                        value={field.value}
                        onBlur={field.onBlur}
                        onChange={(event) =>
                          field.onChange(event.target.valueAsNumber || 0)
                        }
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="cursor-pointer"
                    disabled={variants.fields.length === 1}
                    aria-label="Remove variant"
                    onClick={() => variants.remove(index)}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              </div>
            ))}
            {form.formState.errors.variants?.root && (
              <p className="text-xs text-destructive">
                {form.formState.errors.variants.root.message}
              </p>
            )}
            <div>
              <Button
                type="button"
                variant="outline"
                className="cursor-pointer"
                onClick={() =>
                  variants.append({
                    sku: "",
                    size: "",
                    color: "",
                    stock: 0,
                    lowStockThreshold: 5,
                    priceCents: 1000,
                  })
                }
              >
                <PlusIcon data-icon="inline-start" />
                Add Variant
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Images</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {retainedImages.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {retainedImages.map((image, index) => (
                  <div
                    key={image.id}
                    className="flex flex-col gap-3 rounded-3xl border border-border p-3"
                  >
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
                      <Image
                        src={image.url}
                        alt={image.alt ?? "Product image"}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">
                        Image {index + 1}
                      </span>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="cursor-pointer"
                          disabled={index === 0}
                          aria-label="Move image up"
                          onClick={() => moveImage(image.id, "up")}
                        >
                          <ArrowUpIcon />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="cursor-pointer"
                          disabled={index === retainedImages.length - 1}
                          aria-label="Move image down"
                          onClick={() => moveImage(image.id, "down")}
                        >
                          <ArrowDownIcon />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="cursor-pointer"
                          aria-label="Remove image"
                          onClick={() =>
                            setRetainedImages((current) =>
                              current.filter((item) => item.id !== image.id)
                            )
                          }
                        >
                          <XIcon />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {imagePreviews.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {imagePreviews.map((preview, index) => (
                  <div
                    key={`${preview.name}-${index}`}
                    className="flex flex-col gap-3 rounded-3xl border border-border p-3"
                  >
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
                      <Image
                        src={preview.url}
                        alt={preview.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-muted-foreground">
                        {preview.name}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="cursor-pointer"
                        aria-label="Remove selected image"
                        onClick={() =>
                          setImageFiles((current) =>
                            current.filter((_, itemIndex) => itemIndex !== index)
                          )
                        }
                      >
                        <XIcon />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Field>
              <FieldLabel htmlFor="imageFiles">Upload Images</FieldLabel>
              <Input
                id="imageFiles"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                className="sr-only"
                onChange={(event) =>
                  setImageFiles(Array.from(event.target.files ?? []))
                }
              />
              <Button asChild variant="outline" className="w-full cursor-pointer sm:w-auto">
                <label htmlFor="imageFiles">
                  <ImageUpIcon data-icon="inline-start" />
                  Choose Images
                </label>
              </Button>
              <FieldDescription>
                JPG, PNG, or WebP. Upload requires configured R2 storage.
              </FieldDescription>
            </Field>
          </CardContent>
        </Card>

        <div className="sticky bottom-0 flex flex-col gap-3 border-t border-border bg-background py-4 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer"
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="cursor-pointer"
            disabled={isPending}
            onClick={() => handleSubmit(false)}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <SaveIcon data-icon="inline-start" />
            )}
            Save as Draft
          </Button>
          <Button
            type="button"
            className="cursor-pointer"
            disabled={isPending}
            onClick={() => handleSubmit(true)}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <SendIcon data-icon="inline-start" />
            )}
            Publish
          </Button>
        </div>
      </form>

      <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Discard Unsaved Changes?</DialogTitle>
            <DialogDescription>
              Are you sure? You will lose all unsaved changes.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer"
              onClick={() => setIsCancelDialogOpen(false)}
            >
              Keep Editing
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="cursor-pointer"
              onClick={() => router.push("/dashboard/products")}
            >
              Discard Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
