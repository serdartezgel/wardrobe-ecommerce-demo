"use client";

import { TagIcon } from "lucide-react";
import Link from "next/link";

import type {
  ShopBranding,
  ShopCategory,
  ShopUser,
} from "@/components/shop/layout/types";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type MobileSidebarProps = {
  branding: ShopBranding;
  categories: ShopCategory[];
  user: ShopUser;
  children: React.ReactNode;
};

export function MobileSidebar({
  branding,
  categories,
  user,
  children,
}: MobileSidebarProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent side="left" className="gap-0 p-0">
        <SheetHeader className="border-b border-border p-4">
          <SheetTitle className="text-xl font-bold">{branding.name}</SheetTitle>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
          <nav className="flex flex-col gap-3">
            <SheetClose asChild>
              <Link
                href="/deals"
                className="flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
              >
                <TagIcon data-icon="inline-start" />
                Deals
              </Link>
            </SheetClose>
            <Accordion type="multiple" className="rounded-2xl">
              {categories.map((category) => (
                <AccordionItem key={category.id} value={category.id}>
                  <AccordionTrigger>{category.name}</AccordionTrigger>
                  <AccordionContent>
                    <div className="flex flex-col gap-3">
                      <SheetClose asChild>
                        <Link
                          href={`/${category.slug}`}
                          className="text-sm font-medium text-foreground"
                        >
                          All {category.name}
                        </Link>
                      </SheetClose>
                      {category.children.map((child) => (
                        <div key={child.id} className="flex flex-col gap-2">
                          <SheetClose asChild>
                            <Link
                              href={`/${child.slug}`}
                              className="text-sm font-medium text-foreground"
                            >
                              {child.name}
                            </Link>
                          </SheetClose>
                          <div className="flex flex-col gap-1 pl-3">
                            {child.children.map((grandchild) => (
                              <SheetClose key={grandchild.id} asChild>
                                <Link
                                  href={`/${grandchild.slug}`}
                                  className="text-sm text-muted-foreground"
                                >
                                  {grandchild.name}
                                </Link>
                              </SheetClose>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </nav>
          <Separator />
          <nav className="flex flex-col gap-2">
            {user?.role === "customer" ? (
              <>
                <SheetClose asChild>
                  <Link href="/account/profile" className="text-sm font-medium">
                    Profile
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/account/orders" className="text-sm font-medium">
                    Orders
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/account/addresses"
                    className="text-sm font-medium"
                  >
                    Addresses
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/account/wishlist"
                    className="text-sm font-medium"
                  >
                    Wishlist
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/account/reviews" className="text-sm font-medium">
                    Reviews
                  </Link>
                </SheetClose>
              </>
            ) : user ? (
              <SheetClose asChild>
                <Link href="/dashboard" className="text-sm font-medium">
                  Dashboard
                </Link>
              </SheetClose>
            ) : (
              <>
                <SheetClose asChild>
                  <Link href="/sign-in" className="text-sm font-medium">
                    Sign In
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link href="/sign-up" className="text-sm font-medium">
                    Create Account
                  </Link>
                </SheetClose>
              </>
            )}
          </nav>
          <Separator />
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-foreground">Theme</span>
            <ThemeToggle />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
