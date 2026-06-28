"use client";

import { useEffect, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageUpIcon, SaveIcon } from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { toast } from "sonner";

import { updateCustomerProfile } from "@/lib/db/actions/account.action";
import type { CustomerProfile } from "@/lib/db/queries/account.queries";
import {
  customerProfileSchema,
  type CustomerProfileInput,
} from "@/lib/validations/account.validation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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

interface AccountProfileFormProps {
  profile: CustomerProfile;
}

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "AC"
  );
}

export function AccountProfileForm({ profile }: AccountProfileFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [avatarPreview, setAvatarPreview] = useState(profile.image ?? "");
  const [selectedAvatarName, setSelectedAvatarName] = useState("");
  const form = useForm<CustomerProfileInput>({
    resolver: zodResolver(customerProfileSchema),
    defaultValues: {
      name: profile.name,
      avatarFile: undefined,
    },
  });

  useEffect(() => {
    return () => {
      if (avatarPreview.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  function handleSubmit(values: CustomerProfileInput) {
    startTransition(async () => {
      const result = await updateCustomerProfile(values);

      if (result.success) {
        toast.success("Profile saved.");
        form.reset({
          name: values.name,
          avatarFile: undefined,
        });
        setSelectedAvatarName("");
        router.refresh();
      } else {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          Update the name and avatar shown in your customer account.
        </CardDescription>
      </CardHeader>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <CardContent className="pb-6">
          <FieldGroup>
            <Controller
              name="avatarFile"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Avatar</FieldLabel>
                  <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
                    <Avatar className="size-20">
                      <AvatarImage src={avatarPreview || undefined} alt={profile.name} />
                      <AvatarFallback>{getInitials(profile.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex w-80 max-w-full flex-col gap-2">
                      <Input
                        id={field.name}
                        name={field.name}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        ref={field.ref}
                        className="hidden"
                        aria-invalid={fieldState.invalid}
                        disabled={isPending}
                        onBlur={field.onBlur}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          field.onChange(file);
                          setSelectedAvatarName(file?.name ?? "");

                          if (file) {
                            if (avatarPreview.startsWith("blob:")) {
                              URL.revokeObjectURL(avatarPreview);
                            }

                            setAvatarPreview(URL.createObjectURL(file));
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
                          Choose Avatar
                        </label>
                      </Button>
                      <p className="truncate rounded-3xl border border-border bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                        {selectedAvatarName || "No file selected"}
                      </p>
                    </div>
                  </div>
                  <FieldDescription>
                    JPG, PNG, or WebP. Avatar upload requires configured R2
                    storage.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                  <Input
                    id={field.name}
                    autoComplete="name"
                    aria-invalid={fieldState.invalid}
                    disabled={isPending}
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Field data-disabled>
              <FieldLabel htmlFor="account-profile-email">Email</FieldLabel>
              <Input
                id="account-profile-email"
                type="email"
                value={profile.email}
                disabled
                readOnly
              />
              <FieldDescription>
                Email changes are handled through a separate verified flow.
              </FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" className="cursor-pointer" disabled={isPending}>
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <SaveIcon data-icon="inline-start" />
            )}
            Save Profile
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
