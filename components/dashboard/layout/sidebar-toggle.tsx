"use client";

import { PanelLeftIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function DashboardSidebarToggle() {
  const { state, toggleSidebar } = useSidebar();
  const label = state === "collapsed" ? "Expand Sidebar" : "Collapse Sidebar";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          aria-label={label}
          className="hidden w-full cursor-pointer justify-start md:inline-flex group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
          size="sm"
          type="button"
          variant="ghost"
          onClick={toggleSidebar}
        >
          <PanelLeftIcon data-icon="inline-start" />
          <span className="truncate group-data-[collapsible=icon]:hidden">
            Collapse Sidebar
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}
