"use client";

import { useSyncExternalStore } from "react";
import { ComputerIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/index";

const subscribeToMount = (onStoreChange: () => void): (() => void) => {
  queueMicrotask(onStoreChange);
  return () => undefined;
};

const getMountedSnapshot = (): boolean => true;
const getServerMountedSnapshot = (): boolean => false;

export function ThemeToggle() {
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getMountedSnapshot,
    getServerMountedSnapshot
  );
  const { setTheme, theme } = useTheme();

  if (!mounted) return null;

  return (
    <Tooltip>
      <DropdownMenu>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              aria-label="Toggle theme"
              className="relative"
              size="icon"
              type="button"
              variant="ghost"
            >
              <SunIcon className="scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
              <MoonIcon className="absolute scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem
              className={cn(
                theme === "light" && "bg-primary text-primary-foreground"
              )}
              onClick={() => setTheme("light")}
            >
              <SunIcon data-icon="inline-start" />
              Light
            </DropdownMenuItem>
            <DropdownMenuItem
              className={cn(
                theme === "dark" && "bg-primary text-primary-foreground"
              )}
              onClick={() => setTheme("dark")}
            >
              <MoonIcon data-icon="inline-start" />
              Dark
            </DropdownMenuItem>
            <DropdownMenuItem
              className={cn(
                theme === "system" && "bg-primary text-primary-foreground"
              )}
              onClick={() => setTheme("system")}
            >
              <ComputerIcon data-icon="inline-start" />
              System
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <TooltipContent>Theme</TooltipContent>
    </Tooltip>
  );
}
