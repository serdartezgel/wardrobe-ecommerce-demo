"use client";

import { SearchIcon } from "lucide-react";
import { FormEvent, useRef } from "react";
import { useRouter } from "nextjs-toploader/app";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const query = String(formData.get("q") ?? "").trim();

    router.push(query ? `/search?q=${encodeURIComponent(query)}` : "/search");
  }

  return (
    <Sheet
      onOpenChange={(open) => {
        if (open) window.setTimeout(() => inputRef.current?.focus(), 80);
      }}
    >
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
        <form
          className="mx-auto flex w-full max-w-screen-2xl items-center gap-3 px-4 py-6 md:px-6 lg:px-8"
          onSubmit={handleSubmit}
        >
          <Input
            ref={inputRef}
            name="q"
            type="search"
            placeholder="Search products, brands, and collections"
            className="h-12 text-base"
          />
          <Button type="submit" className="cursor-pointer">
            <SearchIcon data-icon="inline-start" />
            Search
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
