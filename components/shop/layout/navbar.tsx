"use client";

import { MenuIcon, SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { toast } from "sonner";

import { CategoryMenu } from "@/components/shop/layout/category-menu";
import { MobileSidebar } from "@/components/shop/layout/mobile-sidebar";
import { SearchDrawer } from "@/components/shop/layout/search-drawer";
import type {
  ShopBranding,
  ShopCategory,
  ShopUser,
} from "@/components/shop/layout/types";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { authClient } from "@/lib/auth/auth-client";
import { useCartSummary } from "@/lib/stores/cart-store";

type NavbarProps = {
  branding: ShopBranding;
  cartItemCount?: number;
  categories: ShopCategory[];
  user: ShopUser;
  isCartOpen: boolean;
  onCartOpenChange: (open: boolean) => void;
};

export function Navbar({
  branding,
  cartItemCount,
  categories,
  user,
  isCartOpen,
  onCartOpenChange,
}: NavbarProps) {
  const guestCartSummary = useCartSummary();
  const itemCount =
    user?.role === "customer"
      ? (cartItemCount ?? 0)
      : user
        ? 0
        : guestCartSummary.itemCount;

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-border bg-background">
      <div className="relative mx-auto flex h-full max-w-screen-2xl items-center justify-between px-4 md:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center justify-start">
          <div className="hidden min-[1024px]:max-[1349px]:block">
            <CategoryMenu
              categories={categories}
              maxCategories={3}
              showDeals={false}
            />
          </div>
          <div className="hidden min-[1350px]:block">
            <CategoryMenu categories={categories} />
          </div>
          <div className="lg:hidden">
            <MobileSidebar
              branding={branding}
              categories={categories}
              user={user}
            >
              <Button
                aria-label="Open menu"
                className="cursor-pointer"
                size="icon"
                type="button"
                variant="ghost"
              >
                <MenuIcon />
              </Button>
            </MobileSidebar>
          </div>
        </div>

        <Link
          href="/"
          className="absolute left-1/2 max-w-40 -translate-x-1/2 truncate font-heading text-2xl font-bold uppercase tracking-normal text-primary sm:max-w-64 lg:max-w-80"
        >
          {branding.name}
        </Link>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-1">
          <SearchDrawer storeName={branding.name}>
            <Button
              aria-label="Search"
              className="cursor-pointer"
              size="icon"
              type="button"
              variant="ghost"
            >
              <SearchIcon />
            </Button>
          </SearchDrawer>
          <div className="hidden lg:block">
            <ThemeToggle />
          </div>
          <div className="hidden lg:block">
            <UserMenu user={user} />
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Open cart"
                aria-expanded={isCartOpen}
                className="relative cursor-pointer"
                size="icon"
                type="button"
                variant="ghost"
                onClick={() => onCartOpenChange(!isCartOpen)}
              >
                <ShoppingBagIcon />
                {itemCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 min-w-5 px-1">
                    {itemCount}
                  </Badge>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Cart</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}

function UserMenu({ user }: { user: ShopUser }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleSignOut(): void {
    startTransition(async () => {
      const result = await authClient.signOut();

      if (result.error) {
        toast.error(result.error.message);
        return;
      }

      toast.success("Signed out.");
      router.push("/");
      router.refresh();
    });
  }

  if (!user) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            aria-label="Sign in"
            asChild
            className="cursor-pointer"
            size="icon"
            variant="ghost"
          >
            <Link href="/sign-in">
              <UserIcon />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent>Sign In</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              aria-label="Account"
              className="cursor-pointer"
              size="icon"
              type="button"
              variant="ghost"
            >
              <UserIcon />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>Account</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="border-primary/20">
        <DropdownMenuLabel className="rounded-md bg-primary/10">
          <span className="block text-primary">{user.name}</span>
          <span className="block truncate">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {user.role === "customer" ? (
            <>
              <DropdownMenuItem
                asChild
                className="cursor-pointer focus:bg-primary/10 focus:text-primary"
              >
                <Link href="/account/profile">Profile</Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className="cursor-pointer focus:bg-primary/10 focus:text-primary"
              >
                <Link href="/account/orders">Orders</Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className="cursor-pointer focus:bg-primary/10 focus:text-primary"
              >
                <Link href="/account/addresses">Addresses</Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className="cursor-pointer focus:bg-primary/10 focus:text-primary"
              >
                <Link href="/account/wishlist">Wishlist</Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className="cursor-pointer focus:bg-primary/10 focus:text-primary"
              >
                <Link href="/account/reviews">Reviews</Link>
              </DropdownMenuItem>
            </>
          ) : (
            <DropdownMenuItem
              asChild
              className="cursor-pointer focus:bg-primary/10 focus:text-primary"
            >
              <Link href="/dashboard">Dashboard</Link>
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="destructive"
            className="cursor-pointer"
            disabled={isPending}
            onSelect={(event) => {
              event.preventDefault();
              handleSignOut();
            }}
          >
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
