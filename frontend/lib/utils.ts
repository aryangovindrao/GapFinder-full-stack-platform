import clsx, { ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function formatPct(n: number, digits = 0): string {
  return `${n.toFixed(digits)}%`;
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** Deterministic pleasant hue for a category slug — tuned for light backgrounds. */
export function categoryColor(category: string): string {
  let hash = 0;
  for (let i = 0; i < category.length; i++) {
    hash = category.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 65%, 50%)`;
}

export function sentimentLabel(score: number | null | undefined): {
  label: string;
  classes: string;
} {
  if (score == null) {
    return { label: "Unknown", classes: "bg-slate-100 text-slate-600 ring-1 ring-slate-200" };
  }
  if (score > 0.15) {
    return {
      label: "Positive",
      classes: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    };
  }
  if (score < -0.15) {
    return {
      label: "Negative",
      classes: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    };
  }
  return { label: "Mixed", classes: "bg-amber-50 text-amber-700 ring-1 ring-amber-200" };
}
