"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LogInIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "nextjs-toploader/app";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth/auth-client";
import {
  getPostAuthRedirect,
  getRoleFromUnknown,
  normalizeCallbackUrl,
} from "@/lib/auth/redirect";
import {
  signUpSchema,
  type SignUpInput,
} from "@/lib/validations/auth.validation";

type SignUpFormProps = {
  callbackUrl?: string;
};

export function SignUpForm({ callbackUrl = "/" }: SignUpFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const safeCallbackUrl = normalizeCallbackUrl(
    searchParams.get("callbackUrl") ?? callbackUrl
  );

  const form = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  function handleSubmit(values: SignUpInput): void {
    startTransition(async () => {
      const result = await authClient.signUp.email(values);

      if (result.error) {
        toast.error(result.error.message);
        return;
      }

      toast.success("Account created.");
      router.push(
        getPostAuthRedirect(getRoleFromUnknown(result.data?.user), safeCallbackUrl)
      );
      router.refresh();
    });
  }

  function handleGoogleSignIn(): void {
    startTransition(async () => {
      const callback = new URL("/auth/callback", window.location.origin);
      callback.searchParams.set("callbackUrl", safeCallbackUrl);

      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: callback.href,
      });

      if (result.error) {
        toast.error(result.error.message);
      }
    });
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={form.handleSubmit(handleSubmit)}
    >
      <FieldGroup>
        <Controller
          control={form.control}
          name="name"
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
        <Controller
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Email</FieldLabel>
              <Input
                id={field.name}
                type="email"
                autoComplete="email"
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
        <Controller
          control={form.control}
          name="password"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Password</FieldLabel>
              <Input
                id={field.name}
                type="password"
                autoComplete="new-password"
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
      </FieldGroup>
      <Button type="submit" className="cursor-pointer" disabled={isPending}>
        {isPending && <Spinner data-icon="inline-start" />}
        Create account
      </Button>
      <FieldSeparator>or</FieldSeparator>
      <Button
        type="button"
        variant="outline"
        className="cursor-pointer"
        disabled={isPending}
        onClick={handleGoogleSignIn}
      >
        <LogInIcon data-icon="inline-start" />
        Continue with Google
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={`/sign-in?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`}
          className="font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
