import type { Metadata } from "next";

import { DashboardHeader } from "@/components/dashboard/layout/header";
import { DashboardSidebar } from "@/components/dashboard/layout/sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ForbiddenError } from "@/lib/config/http-errors";
import { requireAuth, requireRole } from "@/lib/auth/auth";
import type { Role } from "@/lib/auth/auth";
import { getDashboardNotifications } from "@/lib/db/queries/notifications.queries";
import { getStoreBranding } from "@/lib/db/queries/settings.queries";

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | Dashboard",
  },
};

function getDashboardRole(role: string): Extract<Role, "admin" | "staff"> {
  if (role === "admin" || role === "staff") return role;
  throw new ForbiddenError();
}

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireAuth();
  requireRole(session, "admin", "staff");
  if (session.user.isSuspended) throw new ForbiddenError();

  const role = getDashboardRole(session.user.role);
  const [notifications, branding] = await Promise.all([
    getDashboardNotifications(),
    getStoreBranding(),
  ]);

  return (
    <SidebarProvider>
      <DashboardSidebar branding={branding} role={role} />
      <SidebarInset>
        <DashboardHeader
          notifications={notifications}
          user={{
            name: session.user.name,
            email: session.user.email,
            image: session.user.image,
            role,
          }}
        />
        <div className="mx-auto w-full max-w-screen-2xl px-4 py-6 md:px-6 lg:px-8">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
