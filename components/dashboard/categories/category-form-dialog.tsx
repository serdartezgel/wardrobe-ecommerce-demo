"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "nextjs-toploader/app";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageUpIcon, SaveIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  createCategory,
  updateCategory,
} from "@/lib/db/actions/category.action";
import type {
  CategoryParentOption,
  CategoryTreeItem,
} from "@/lib/db/queries/category.queries";
import { slugify } from "@/lib/utils/url";
import {
  categoryFormSchema,
  type CategoryFormInput,
} from "@/lib/validations/category.validation";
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
import {
  getDescendantIds,
  getLeafSlug,
} from "@/components/dashboard/categories/category-tree-utils";

export type CategoryDialogMode =
  | { type: "create" }
  | { type: "edit"; category: CategoryTreeItem }
  | null;

interface CategoryFormDialogProps {
  mode: CategoryDialogMode;
  parentOptions: CategoryParentOption[];
  onOpenChange: (open: boolean) => void;
}

function renderParentOptions(options: CategoryParentOption[]) {
  const rootOptions = options.filter((option) => option.level === 1);
  const childOptions = options.filter((option) => option.level === 2);

  return rootOptions.map((rootOption) => {
    const children = childOptions.filter(
      (option) => option.parentId === rootOption.id
    );

    return (
      <optgroup key={rootOption.id} label={rootOption.name}>
        <option value={rootOption.id}>{rootOption.name}</option>
        {children.map((child) => (
          <option key={child.id} value={child.id}>
            {`${rootOption.name} / ${child.name}`}
          </option>
        ))}
      </optgroup>
    );
  });
}

export function CategoryFormDialog({
  mode,
  parentOptions,
  onOpenChange,
}: CategoryFormDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSlugDirty, setIsSlugDirty] = useState(false);
  const [imagePreview, setImagePreview] = useState("");
  const category = mode?.type === "edit" ? mode.category : null;
  const descendants = category ? getDescendantIds(category) : new Set<string>();
  const filteredParentOptions = parentOptions.filter(
    (option) => option.id !== category?.id && !descendants.has(option.id)
  );
  const form = useForm<CategoryFormInput>({
    resolver: zodResolver(categoryFormSchema),
    values: {
      id: category?.id,
      name: category?.name ?? "",
      slug: category ? getLeafSlug(category) : "",
      parentId: category?.parentId ?? null,
      imageFile: undefined,
    },
  });

  function handleSubmit(values: CategoryFormInput) {
    const submit = category
      ? updateCategory({
          ...values,
          id: category.id,
        })
      : createCategory(values);

    startTransition(async () => {
      const result = await submit;

      if (result.success) {
        toast.success(category ? "Category updated." : "Category created.");
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Dialog
      open={mode !== null}
      onOpenChange={(open) => {
        if (!open) {
          setIsSlugDirty(false);
          setImagePreview("");
        }
        onOpenChange(open);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {category ? "Edit Category" : "Add Category"}
          </DialogTitle>
          <DialogDescription>
            Configure the category label, URL slug, parent, and merchandising
            image.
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
                    Enter the final slug segment. Parent slugs are prepended
                    automatically.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="parentId"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Parent category</FieldLabel>
                  <select
                    id={field.name}
                    name={field.name}
                    value={field.value ?? ""}
                    onBlur={field.onBlur}
                    onChange={(event) =>
                      field.onChange(event.target.value || null)
                    }
                    aria-invalid={fieldState.invalid}
                    className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Root category</option>
                    {renderParentOptions(filteredParentOptions)}
                  </select>
                  <FieldDescription>
                    Only Level 1 and Level 2 categories can be parents.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="imageFile"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Image</FieldLabel>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex size-20 items-center justify-center overflow-hidden rounded-3xl border border-border bg-muted">
                      {imagePreview || category?.imageUrl ? (
                        <Image
                          src={imagePreview || category?.imageUrl || ""}
                          alt="Category image preview"
                          width={80}
                          height={80}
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
                          setImagePreview(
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
                          Choose Image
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
              {category ? "Save Category" : "Create Category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
