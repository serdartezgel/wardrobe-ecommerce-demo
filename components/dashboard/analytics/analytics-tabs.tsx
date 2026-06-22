import Link from "next/link";
import {
  BoxesIcon,
  ChartNoAxesCombinedIcon,
  DollarSignIcon,
  LayoutDashboardIcon,
  PackageIcon,
  SlidersHorizontalIcon,
  TagsIcon,
  UsersIcon,
} from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ANALYTICS_TABS,
  buildAnalyticsHref,
  type AnalyticsTabValue,
  type TimeframeValue,
} from "@/lib/utils/analytics";

const tabIcons = {
  overview: LayoutDashboardIcon,
  products: PackageIcon,
  categories: TagsIcon,
  customers: UsersIcon,
  inventory: BoxesIcon,
  financial: DollarSignIcon,
  custom: SlidersHorizontalIcon,
} satisfies Record<AnalyticsTabValue, typeof ChartNoAxesCombinedIcon>;

interface AnalyticsTabsProps {
  activeTab: AnalyticsTabValue;
  timeframe: TimeframeValue;
  children: React.ReactNode;
}

export function AnalyticsTabs({
  activeTab,
  timeframe,
  children,
}: AnalyticsTabsProps) {
  return (
    <Tabs value={activeTab}>
      <TabsList variant="line" className="w-full justify-start overflow-x-auto">
        {ANALYTICS_TABS.map((tab) => {
          const Icon = tabIcons[tab.value];

          return (
            <TabsTrigger key={tab.value} value={tab.value} asChild>
              <Link href={buildAnalyticsHref(tab.value, timeframe)}>
                <Icon data-icon="inline-start" />
                {tab.label}
              </Link>
            </TabsTrigger>
          );
        })}
      </TabsList>
      <TabsContent value={activeTab} className="mt-4 flex flex-col gap-6">
        {children}
      </TabsContent>
    </Tabs>
  );
}
