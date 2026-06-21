import Link from "next/link";
import { MegaphoneIcon, TicketPercentIcon } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const discountTabs = [
  {
    value: "promotions",
    label: "Promotions",
    href: "/dashboard/discounts?tab=promotions",
    icon: MegaphoneIcon,
  },
  {
    value: "coupons",
    label: "Coupons",
    href: "/dashboard/discounts?tab=coupons",
    icon: TicketPercentIcon,
  },
] as const;

export type DiscountTabValue = (typeof discountTabs)[number]["value"];

interface DiscountTabsProps {
  activeTab: DiscountTabValue;
  children: React.ReactNode;
}

export function DiscountTabs({ activeTab, children }: DiscountTabsProps) {
  return (
    <Tabs value={activeTab}>
      <TabsList variant="line" className="w-full justify-start overflow-x-auto">
        {discountTabs.map((tab) => {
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
      <TabsContent value={activeTab} className="mt-4 flex flex-col gap-6">
        {children}
      </TabsContent>
    </Tabs>
  );
}
