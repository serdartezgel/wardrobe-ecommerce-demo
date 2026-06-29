import { TagIcon } from "lucide-react";
import Link from "next/link";

import type { ShopCategory } from "@/components/shop/layout/types";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

type CategoryMenuProps = {
  categories: ShopCategory[];
  maxCategories?: number;
  showDeals?: boolean;
};

export function CategoryMenu({
  categories,
  maxCategories,
  showDeals = true,
}: CategoryMenuProps) {
  const visibleCategories =
    typeof maxCategories === "number"
      ? categories.slice(0, maxCategories)
      : categories;

  return (
    <NavigationMenu viewport={false}>
      <NavigationMenuList>
        {showDeals && (
          <NavigationMenuItem>
            <NavigationMenuLink asChild>
              <Link
                href="/deals"
                className="font-medium hover:bg-primary/10 hover:text-primary"
              >
                <TagIcon data-icon="inline-start" />
                Deals
              </Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
        )}
        {visibleCategories.map((category) => (
          <NavigationMenuItem key={category.id}>
            <NavigationMenuTrigger className="data-open:bg-primary/10 data-open:text-primary data-popup-open:bg-primary/10 data-popup-open:text-primary">
              {category.name}
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="grid w-120 grid-cols-2 gap-3 p-3">
                <NavigationMenuLink asChild>
                  <Link
                    href={`/${category.slug}`}
                    className="col-span-2 flex flex-col gap-1 rounded-2xl border border-primary/20 bg-primary/10 p-4 hover:bg-primary/15"
                  >
                    <span className="font-heading text-lg font-semibold text-primary">
                      Shop {category.name}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      Browse every product in this department.
                    </span>
                  </Link>
                </NavigationMenuLink>
                {category.children.map((child) => (
                  <div key={child.id} className="flex flex-col gap-2">
                    <NavigationMenuLink asChild>
                      <Link
                        href={`/${child.slug}`}
                        className="font-medium text-foreground hover:bg-primary/10 hover:text-primary"
                      >
                        {child.name}
                      </Link>
                    </NavigationMenuLink>
                    <div className="flex flex-col gap-1">
                      {child.children.map((grandchild) => (
                        <NavigationMenuLink key={grandchild.id} asChild>
                          <Link
                            href={`/${grandchild.slug}`}
                            className="text-sm text-muted-foreground hover:bg-primary/10 hover:text-primary"
                          >
                            {grandchild.name}
                          </Link>
                        </NavigationMenuLink>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
