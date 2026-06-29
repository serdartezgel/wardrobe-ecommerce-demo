"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageUpIcon, SaveIcon } from "lucide-react";
import { toast } from "sonner";

import { updateGeneralSettings } from "@/lib/db/actions/settings.action";
import type { StoreSettingsView } from "@/lib/db/queries/settings.queries";
import {
  generalSettingsSchema,
  type GeneralSettingsInput,
} from "@/lib/validations/settings.validation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

interface GeneralSettingsFormProps {
  settings: StoreSettingsView;
}

export function GeneralSettingsForm({ settings }: GeneralSettingsFormProps) {
  const [isPending, startTransition] = useTransition();
  const [logoPreview, setLogoPreview] = useState(settings.logoUrl ?? "");
  const [selectedLogoName, setSelectedLogoName] = useState("");
  const form = useForm<GeneralSettingsInput>({
    resolver: zodResolver(generalSettingsSchema),
    defaultValues: {
      name: settings.name,
      contactEmail: settings.contactEmail,
      logoFile: undefined,
    },
  });

  useEffect(() => {
    return () => {
      if (logoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(logoPreview);
      }
    };
  }, [logoPreview]);

  function handleSubmit(values: GeneralSettingsInput) {
    startTransition(async () => {
      const result = await updateGeneralSettings(values);

      if (result.success) {
        toast.success("General settings saved.");
        form.reset({
          name: values.name,
          contactEmail: values.contactEmail,
          logoFile: undefined,
        });
        setSelectedLogoName("");
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>General Settings</CardTitle>
        <CardDescription>
          Manage the public store identity and customer contact channel.
        </CardDescription>
      </CardHeader>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <CardContent className="pb-6">
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Store name</FieldLabel>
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
              name="contactEmail"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Contact email</FieldLabel>
                  <Input
                    id={field.name}
                    type="email"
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
              name="logoFile"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Logo</FieldLabel>
                  <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex size-20 items-center justify-center overflow-hidden rounded-3xl border border-border bg-muted">
                      {logoPreview ? (
                        <Image
                          src={logoPreview}
                          alt="Store logo preview"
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
                        className="hidden"
                        aria-invalid={fieldState.invalid}
                        onBlur={field.onBlur}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          field.onChange(file);
                          setSelectedLogoName(file?.name ?? "");

                          if (file) {
                            if (logoPreview.startsWith("blob:")) {
                              URL.revokeObjectURL(logoPreview);
                            }

                            setLogoPreview(URL.createObjectURL(file));
                          }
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
                      <p className="truncate rounded-3xl border border-border bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                        {selectedLogoName || "No file selected"}
                      </p>
                    </div>
                  </div>
                  <FieldDescription>
                    JPG, PNG, or WebP. Logo upload requires configured R2
                    storage.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" className="cursor-pointer" disabled={isPending}>
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <SaveIcon data-icon="inline-start" />
            )}
            Save General
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
