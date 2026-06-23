"use client";

import { useState } from "react";

import { GlobalSearchInput } from "@/components/shop/search/global-search-input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type SearchDrawerProps = {
  storeName: string;
  children: React.ReactNode;
};

export function SearchDrawer({ storeName, children }: SearchDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <SheetTrigger asChild>{children}</SheetTrigger>
        </TooltipTrigger>
        <TooltipContent>Search</TooltipContent>
      </Tooltip>
      <SheetContent side="top" className="p-0">
        <SheetHeader className="sr-only">
          <SheetTitle>Search {storeName}</SheetTitle>
        </SheetHeader>
        <div className="mx-auto w-full max-w-screen-2xl px-4 py-6 md:px-6 lg:px-8">
          <GlobalSearchInput
            autoFocus={isOpen}
            onSearch={() => setIsOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
