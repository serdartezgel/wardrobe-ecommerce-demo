"use client";

import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

export default function ErrorPage({
  unstable_retry,
}: ErrorPageProps) {
  return (
    <main className="flex min-h-svh items-center justify-center px-4 py-16">
      <section className="flex max-w-md flex-col items-center gap-4 text-center">
        <p className="text-sm font-medium text-muted-foreground">
          Something went wrong.
        </p>
        <h1 className="font-heading text-3xl font-bold">
          We could not load this page.
        </h1>
        <p className="text-sm text-muted-foreground">
          Try again in a moment. If it keeps happening, head back home and
          continue browsing from there.
        </p>
        <Button
          type="button"
          className="cursor-pointer"
          onClick={() => unstable_retry()}
        >
          Try again
        </Button>
      </section>
    </main>
  );
}
