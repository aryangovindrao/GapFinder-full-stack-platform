"use client";

import { cn } from "@/lib/utils";
import { severityForScore, type SeverityLevel } from "@/types";

const styles: Record<SeverityLevel, { dot: string; cls: string }> = {
  HIGH: {
    dot: "bg-rose-500",
    cls: "bg-rose-50 text-rose-700 ring-rose-200",
  },
  MEDIUM: {
    dot: "bg-amber-500",
    cls: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  LOW: {
    dot: "bg-emerald-500",
    cls: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
};

export function SeverityBadge({
  level,
  score,
  className,
  withLabel = true,
}: {
  level?: SeverityLevel;
  score?: number;
  className?: string;
  withLabel?: boolean;
}) {
  const resolved: SeverityLevel = level ?? severityForScore(score ?? 0);
  const s = styles[resolved];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ring-1",
        s.cls,
        className,
      )}
    >
      <span aria-hidden className={cn("w-1.5 h-1.5 rounded-full", s.dot)} />
      {withLabel && <span>{resolved}</span>}
    </span>
  );
}
