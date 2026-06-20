import Link from "next/link";

import { DashboardSidebarNav } from "@/components/dashboard/layout/sidebar-nav";
import { DashboardSidebarToggle } from "@/components/dashboard/layout/sidebar-toggle";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import type { Role } from "@/lib/auth/auth";
import type { StoreBranding } from "@/lib/db/queries/settings.queries";

type DashboardSidebarProps = {
  branding: StoreBranding;
  role: Extract<Role, "admin" | "staff">;
};

export function DashboardSidebar({ branding, role }: DashboardSidebarProps) {
  const brandInitial = branding.name.trim().charAt(0).toUpperCase() || "W";

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 flex-row items-center border-b border-sidebar-border px-3 py-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
        <Link
          href="/dashboard"
          aria-label={`${branding.name} dashboard`}
          className="flex h-8 min-w-0 items-center rounded-md px-1 font-heading font-bold uppercase tracking-normal text-primary transition-colors group-data-[collapsible=icon]:justify-center"
        >
          <span className="truncate text-2xl group-data-[collapsible=icon]:hidden">
            {branding.name}
          </span>
          <span className="hidden size-8 items-center justify-center rounded-md bg-primary/10 text-lg group-data-[collapsible=icon]:flex">
            {brandInitial}
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <DashboardSidebarNav role={role} />
      </SidebarContent>
      <SidebarFooter className="items-start border-t border-sidebar-border p-3 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:p-2">
        <DashboardSidebarToggle />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
