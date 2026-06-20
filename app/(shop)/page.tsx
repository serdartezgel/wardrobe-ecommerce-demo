import { getStoreBranding } from "@/lib/db/queries/settings.queries";

export default async function HomePage() {
  const branding = await getStoreBranding();

  return (
    <main className="flex flex-col gap-6">
      <section className="rounded-3xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">
          Welcome to {branding.name}
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-foreground">
          Shop the latest multi-brand essentials.
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          The full homepage arrives in Feature 23. For now, the storefront shell
          is ready for navigation, search, cart, and category browsing.
        </p>
      </section>
    </main>
  );
}
