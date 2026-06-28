"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HeartIcon,
  MapPinIcon,
  PackageIcon,
  StarIcon,
  UserIcon,
} from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const accountTabs = [
  {
    value: "profile",
    label: "Profile",
    href: "/account/profile",
    icon: UserIcon,
  },
  {
    value: "orders",
    label: "Orders",
    href: "/account/orders",
    icon: PackageIcon,
  },
  {
    value: "addresses",
    label: "Addresses",
    href: "/account/addresses",
    icon: MapPinIcon,
  },
  {
    value: "wishlist",
    label: "Wishlist",
    href: "/account/wishlist",
    icon: HeartIcon,
  },
  {
    value: "reviews",
    label: "Reviews",
    href: "/account/reviews",
    icon: StarIcon,
  },
] as const;

function getActiveTab(pathname: string): (typeof accountTabs)[number]["value"] {
  return (
    accountTabs.find((tab) => pathname.startsWith(tab.href))?.value ?? "profile"
  );
}

export function AccountTabs({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const activeTab = getActiveTab(pathname);

  return (
    <Tabs value={activeTab}>
      <TabsList variant="line" className="w-full justify-start overflow-x-auto">
        {accountTabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <TabsTrigger key={tab.value} value={tab.value} asChild>
              <Link href={tab.href}>
                <Icon data-icon="inline-start" />
                {tab.label}
              </Link>
            </TabsTrigger>
          );
        })}
      </TabsList>
      <TabsContent value={activeTab} className="mt-6">
        {children}
      </TabsContent>
    </Tabs>
  );
}
