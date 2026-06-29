"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageUpIcon, SaveIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  createBrand,
  updateBrand,
} from "@/lib/db/actions/brand.action";
import type { BrandRow } from "@/lib/db/queries/brand.queries";
import { slugify } from "@/lib/utils/url";
import {
  brandFormSchema,
  type BrandFormInput,
} from "@/lib/validations/brand.validation";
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

export type BrandDialogMode =
  | { type: "create" }
  | { type: "edit"; brand: BrandRow }
  | null;

interface BrandFormDialogProps {
  mode: BrandDialogMode;
  onOpenChange: (open: boolean) => void;
}

export function BrandFormDialog({
  mode,
  onOpenChange,
}: BrandFormDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSlugDirty, setIsSlugDirty] = useState(false);
  const [logoPreview, setLogoPreview] = useState("");
  const brand = mode?.type === "edit" ? mode.brand : null;
  const form = useForm<BrandFormInput>({
    resolver: zodResolver(brandFormSchema),
    values: {
      id: brand?.id,
      name: brand?.name ?? "",
      slug: brand?.slug ?? "",
      logoFile: undefined,
    },
  });

  function handleSubmit(values: BrandFormInput) {
    const submit = brand
      ? updateBrand({
          ...values,
          id: brand.id,
        })
      : createBrand(values);

    startTransition(async () => {
      const result = await submit;

      if (result.success) {
        toast.success(brand ? "Brand updated." : "Brand created.");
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
          setLogoPreview("");
        }
        onOpenChange(open);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{brand ? "Edit Brand" : "Add Brand"}</DialogTitle>
          <DialogDescription>
            Configure the brand name, URL slug, and logo asset.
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
                    Used for storefront filters and future brand URLs.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="logoFile"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Logo</FieldLabel>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex size-20 items-center justify-center overflow-hidden rounded-3xl border border-border bg-muted">
                      {logoPreview || brand?.logoUrl ? (
                        <Image
                          src={logoPreview || brand?.logoUrl || ""}
                          alt="Brand logo preview"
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
                          setLogoPreview(file ? URL.createObjectURL(file) : "");
                        }}
                      />
                      <Button
                        asChild
                        className="w-full cursor-pointer justify-start"
                        variant="outline"
                      >
                        <label htmlFor={field.name}>
                          <ImageUpIcon data-icon="inline-start" />
                          Choose Logo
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
              {brand ? "Save Brand" : "Create Brand"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
