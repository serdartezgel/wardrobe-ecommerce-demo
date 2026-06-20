"use client";

import {
  BarChart3Icon,
  BoxesIcon,
  FolderKanbanIcon,
  LayoutDashboardIcon,
  PackageIcon,
  PercentIcon,
  SettingsIcon,
  ShieldIcon,
  ShoppingBagIcon,
  StarIcon,
  TagsIcon,
  TicketPercentIcon,
  UserCircleIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { Role } from "@/lib/auth/auth";

type DashboardNavItem = {
  label: string;
  href: string;
  icon: ComponentType;
  adminOnly?: boolean;
};

const DASHBOARD_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboardIcon },
  { label: "Categories", href: "/dashboard/categories", icon: TagsIcon },
  { label: "Brands", href: "/dashboard/brands", icon: TicketPercentIcon },
  { label: "Products", href: "/dashboard/products", icon: PackageIcon },
  { label: "Inventory", href: "/dashboard/inventory", icon: BoxesIcon },
  { label: "Orders", href: "/dashboard/orders", icon: ShoppingBagIcon },
  { label: "Customers", href: "/dashboard/customers", icon: UsersIcon },
  {
    label: "Collections",
    href: "/dashboard/collections",
    icon: FolderKanbanIcon,
  },
  {
    label: "Discounts & Coupons",
    href: "/dashboard/discounts",
    icon: PercentIcon,
  },
  { label: "Reviews", href: "/dashboard/reviews", icon: StarIcon },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3Icon },
  {
    label: "Management",
    href: "/dashboard/management",
    icon: ShieldIcon,
    adminOnly: true,
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: SettingsIcon,
    adminOnly: true,
  },
  { label: "Profile", href: "/dashboard/profile", icon: UserCircleIcon },
];

type DashboardSidebarNavProps = {
  role: Extract<Role, "admin" | "staff">;
};

export function DashboardSidebarNav({ role }: DashboardSidebarNavProps) {
  const pathname = usePathname();
  const items = DASHBOARD_NAV_ITEMS.filter(
    (item) => !item.adminOnly || role === "admin"
  );

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  className="cursor-pointer rounded-md hover:bg-sidebar-primary/50 data-active:bg-sidebar-primary/50 data-active:hover:bg-sidebar-primary/60"
                  isActive={isActive}
                  tooltip={item.label}
                >
                  <Link href={item.href}>
                    <Icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
