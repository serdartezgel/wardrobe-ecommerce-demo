import { HeartIcon, MailIcon, SendIcon, StarIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import type { ShopBranding } from "@/components/shop/layout/types";

const navGroups = [
  {
    title: "Help",
    links: [
      { label: "Contact Us", href: "/help/contact" },
      { label: "Shipping", href: "/help/shipping" },
      { label: "Returns", href: "/help/returns" },
      { label: "Size Guide", href: "/help/size-guide" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Our Story", href: "/about" },
      { label: "Careers", href: "/about/careers" },
      { label: "Stores", href: "/about/stores" },
      { label: "Sustainability", href: "/about/sustainability" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "Privacy Policy", href: "/policies/privacy" },
      { label: "Terms of Use", href: "/policies/terms" },
      { label: "Cookie Policy", href: "/policies/cookies" },
      { label: "Accessibility", href: "/policies/accessibility" },
    ],
  },
];

type FooterProps = {
  branding: ShopBranding;
};

export function Footer({ branding }: FooterProps) {
  return (
    <footer className="mt-auto bg-muted">
      <div className="mx-auto flex max-w-screen-2xl flex-col gap-8 px-4 py-10 md:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[1.2fr_2fr] lg:grid-cols-[1.1fr_1.9fr_1.1fr]">
          <div className="flex flex-col gap-4">
            <Link
              href="/"
              className="font-heading text-2xl font-bold uppercase text-primary"
            >
              {branding.name}
            </Link>
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              Multi-brand essentials for sport, travel, and everyday style.
              Curated collections, seasonal deals, and reliable wardrobe staples
              in one place.
            </p>
            <div className="flex items-center gap-2">
              <Button
                aria-label="Community"
                className="cursor-pointer"
                size="icon-sm"
                type="button"
                variant="ghost"
              >
                <HeartIcon />
              </Button>
              <Button
                aria-label="Reviews"
                className="cursor-pointer"
                size="icon-sm"
                type="button"
                variant="ghost"
              >
                <StarIcon />
              </Button>
              <Button
                aria-label="Updates"
                className="cursor-pointer"
                size="icon-sm"
                type="button"
                variant="ghost"
              >
                <SendIcon />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
            {navGroups.map((group) => (
              <nav key={group.title} className="flex flex-col gap-3">
                <h3 className="font-heading text-base font-semibold text-foreground">
                  {group.title}
                </h3>
                <div className="flex flex-col gap-2">
                  {group.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </nav>
            ))}
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <h3 className="font-heading text-base font-semibold text-foreground">
                Newsletter
              </h3>
              <p className="text-sm leading-6 text-muted-foreground">
                Get new arrivals, deals, and collection notes in your inbox.
              </p>
            </div>
            <form className="flex flex-col gap-2">
              <div className="flex gap-2">
                <Input
                  aria-label="Newsletter email"
                  type="email"
                  placeholder="you@example.com"
                />
                <Button className="cursor-pointer" type="button">
                  <MailIcon data-icon="inline-start" />
                  Subscribe
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Placeholder signup for the demo storefront.
              </p>
            </form>
          </div>
        </div>

        <Separator />

        <div className="flex flex-col gap-2 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>© 2026 {branding.name}. Portfolio demo storefront.</p>
          <p>Stripe test mode, transactional emails, and demo inventory.</p>
        </div>
      </div>
    </footer>
  );
}
