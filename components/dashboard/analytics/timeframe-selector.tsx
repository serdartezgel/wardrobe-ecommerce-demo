"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";

import {
  TIMEFRAMES,
  type AnalyticsTabValue,
  type TimeframeValue,
} from "@/lib/utils/analytics";

interface TimeframeSelectorProps {
  value: TimeframeValue;
  activeTab: AnalyticsTabValue;
}

const nativeSelectClassName =
  "h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

export function TimeframeSelector({
  value,
  activeTab,
}: TimeframeSelectorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(nextValue: TimeframeValue) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", activeTab);
    params.set("timeframe", nextValue);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <select
      value={value}
      onChange={(event) => handleChange(event.target.value as TimeframeValue)}
      className={nativeSelectClassName}
      aria-label="Select analytics timeframe"
    >
      {TIMEFRAMES.map((timeframe) => (
        <option key={timeframe.value} value={timeframe.value}>
          {timeframe.label}
        </option>
      ))}
    </select>
  );
}
