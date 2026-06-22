import { SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function MobileHomeSearch() {
  return (
    <form action="/search" className="flex gap-2 md:hidden">
      <Input
        aria-label="Search products"
        name="q"
        placeholder="Search products"
        type="search"
        className="h-11"
      />
      <Button type="submit" size="icon" className="h-11 cursor-pointer">
        <SearchIcon />
      </Button>
    </form>
  );
}
