import { ArrowRightIcon, UserPlusIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

type BecomeMemberCtaProps = {
  isAuthenticated: boolean;
};

export function BecomeMemberCta({ isAuthenticated }: BecomeMemberCtaProps) {
  if (isAuthenticated) return null;

  return (
    <section className="rounded-3xl border border-border bg-card p-6 md:p-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="text-xs font-medium uppercase text-primary">
            Member access
          </p>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Create an account for saved carts and faster checkout.
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Customer account pages, persistent cart merge, checkout, wishlist,
            and reviews continue in the upcoming commerce features.
          </p>
        </div>
        <Button asChild className="w-fit cursor-pointer">
          <Link href="/sign-up">
            <UserPlusIcon data-icon="inline-start" />
            Become a Member
            <ArrowRightIcon data-icon="inline-end" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
