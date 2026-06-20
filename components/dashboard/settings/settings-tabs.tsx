import Link from "next/link";
import {
  ClipboardListIcon,
  SettingsIcon,
  TruckIcon,
} from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const settingsTabs = [
  {
    value: "general",
    label: "General",
    href: "/dashboard/settings?tab=general",
    icon: SettingsIcon,
  },
  {
    value: "tax-shipping",
    label: "Tax & Shipping",
    href: "/dashboard/settings?tab=tax-shipping",
    icon: TruckIcon,
  },
  {
    value: "audit-log",
    label: "Audit Log",
    href: "/dashboard/settings?tab=audit-log",
    icon: ClipboardListIcon,
  },
] as const;

export type SettingsTabValue = (typeof settingsTabs)[number]["value"];

interface SettingsTabsProps {
  activeTab: SettingsTabValue;
  children: React.ReactNode;
}

export function SettingsTabs({ activeTab, children }: SettingsTabsProps) {
  return (
    <Tabs value={activeTab}>
      <TabsList variant="line" className="w-full justify-start overflow-x-auto">
        {settingsTabs.map((tab) => {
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
      <TabsContent value={activeTab} className="mt-4">
        {children}
      </TabsContent>
    </Tabs>
  );
}
