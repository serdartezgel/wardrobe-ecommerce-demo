"use client";

import {
  BellIcon,
  ChevronDownIcon,
  HomeIcon,
  LogOutIcon,
  StoreIcon,
  UserIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { toast } from "sonner";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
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
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { authClient } from "@/lib/auth/auth-client";
import type { Role } from "@/lib/auth/auth";
import type { DashboardNotifications } from "@/lib/db/queries/notifications.queries";
import { cn } from "@/lib/utils/index";

type DashboardHeaderUser = {
  name: string;
  email: string;
  image?: string | null;
  role: Extract<Role, "admin" | "staff">;
};

type DashboardHeaderProps = {
  notifications: DashboardNotifications;
  user: DashboardHeaderUser;
};

export function DashboardHeader({ notifications, user }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-border bg-background">
      <div className="flex h-full items-center justify-between gap-4 px-4 md:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <SidebarTrigger className="cursor-pointer md:hidden" />
            </TooltipTrigger>
            <TooltipContent>Toggle sidebar</TooltipContent>
          </Tooltip>
          <DashboardBreadcrumb />
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <ThemeToggle />
          <NotificationsMenu notifications={notifications} />
          <UserMenu user={user} />
        </div>
      </div>
    </header>
  );
}

function DashboardBreadcrumb() {
  const pathname = usePathname();
  const segments = pathname
    .split("/")
    .filter(Boolean)
    .map((segment) =>
      segment
        .split("-")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ")
    );

  const current = segments.at(-1) ?? "Dashboard";

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem className="hidden sm:inline-flex">
          <HomeIcon />
        </BreadcrumbItem>
        {segments.length > 1 && (
          <>
            <BreadcrumbSeparator className="hidden sm:inline-flex" />
            <BreadcrumbItem className="hidden sm:inline-flex">
              <span>{segments[0]}</span>
            </BreadcrumbItem>
          </>
        )}
        <BreadcrumbSeparator className="hidden sm:inline-flex" />
        <BreadcrumbItem>
          <BreadcrumbPage>{current}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function NotificationsMenu({
  notifications,
}: {
  notifications: DashboardNotifications;
}) {
  const total =
    notifications.lowStockVariants +
    notifications.unconfirmedOrders +
    notifications.pendingReviews;
  const items = [
    {
      label: "Low stock variants",
      count: notifications.lowStockVariants,
    },
    {
      label: "Unconfirmed orders",
      count: notifications.unconfirmedOrders,
    },
    {
      label: "Pending reviews",
      count: notifications.pendingReviews,
    },
  ];

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              aria-label="Notifications"
              className="relative cursor-pointer"
              size="icon"
              type="button"
              variant="ghost"
            >
              <BellIcon />
              {total > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 min-w-5 px-1">
                  {total}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>Notifications</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="flex items-center justify-between gap-3">
          <span>Notifications</span>
          <Button
            className="h-7 cursor-pointer px-2 text-xs"
            size="sm"
            type="button"
            variant="ghost"
          >
            Mark all as read
          </Button>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {total === 0 ? (
            <DropdownMenuItem disabled>No new notifications.</DropdownMenuItem>
          ) : (
            items.map((item) => (
              <DropdownMenuItem
                key={item.label}
                className="flex items-center justify-between gap-3"
              >
                <span>{item.label}</span>
                <Badge variant="secondary">{item.count}</Badge>
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UserMenu({ user }: { user: DashboardHeaderUser }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              aria-label="Account"
              className="gap-2 cursor-pointer"
              size="sm"
              type="button"
              variant="ghost"
            >
              <Avatar className="size-7">
                <AvatarImage src={user.image ?? undefined} alt={user.name} />
                <AvatarFallback>{initials || "WA"}</AvatarFallback>
              </Avatar>
              <ChevronDownIcon data-icon="inline-end" />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>Account</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>
          <span className="block truncate text-sm font-medium">{user.name}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {user.email}
          </span>
          <Badge
            className={cn(
              "mt-2",
              user.role === "admin"
                ? "bg-role-admin-subtle text-role-admin"
                : "bg-role-staff-subtle text-role-staff"
            )}
          >
            {user.role}
          </Badge>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild className="cursor-pointer">
            <Link href="/">
              <StoreIcon />
              View Store
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer">
            <Link href="/dashboard/profile">
              <UserIcon />
              Profile
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            className="cursor-pointer"
            disabled={isPending}
            variant="destructive"
            onSelect={(event) => {
              event.preventDefault();
              handleSignOut();
            }}
          >
            <LogOutIcon />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
