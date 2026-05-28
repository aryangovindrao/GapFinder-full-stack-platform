"use client";

import { motion } from "framer-motion";
import { Calendar, Filter, RotateCcw } from "lucide-react";

import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

interface FilterSidebarProps {
  categories: string[];
}

const SENTIMENTS: Array<{ value: "pos" | "neg" | "mixed"; label: string }> = [
  { value: "pos", label: "Positive" },
  { value: "neg", label: "Negative" },
  { value: "mixed", label: "Mixed" },
];

export function FilterSidebar({ categories }: FilterSidebarProps) {
  const filters = useAppStore((s) => s.productFilters);
  const setFilters = useAppStore((s) => s.setProductFilters);
  const reset = useAppStore((s) => s.resetProductFilters);

  return (
    <motion.aside
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="glass p-6 space-y-6 lg:sticky lg:top-20 self-start"
    >
      <header className="flex items-center justify-between pb-1">
        <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Filter className="w-4 h-4 text-brand-500" />
          Filters
        </h3>
        <button
          onClick={reset}
          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-brand-600 transition-colors font-medium"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </header>

      {/* Category */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700">Category</label>
        <select
          value={filters.category ?? ""}
          onChange={(e) => setFilters({ category: e.target.value || undefined })}
          className="w-full px-3 py-2.5 rounded-lg bg-white border border-slate-200 text-sm text-slate-900 glow-focus transition"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Date range */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          Launch date
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            value={filters.date_from ?? ""}
            onChange={(e) => setFilters({ date_from: e.target.value || undefined })}
            className="px-2 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 glow-focus"
          />
          <input
            type="date"
            value={filters.date_to ?? ""}
            onChange={(e) => setFilters({ date_to: e.target.value || undefined })}
            className="px-2 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 glow-focus"
          />
        </div>
      </div>

      {/* Upvote threshold */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-700">Min upvotes</label>
          <span className="text-xs font-bold text-brand-600 tabular-nums">
            {filters.min_upvotes ?? 0}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={2000}
          step={50}
          value={filters.min_upvotes ?? 0}
          onChange={(e) => setFilters({ min_upvotes: Number(e.target.value) })}
          className="w-full accent-brand-500"
        />
        <div className="flex justify-between text-[10px] text-slate-400 font-medium">
          <span>0</span>
          <span>2k+</span>
        </div>
      </div>

      {/* Sentiment */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700">Sentiment</label>
        <div className="grid grid-cols-3 gap-1.5">
          {SENTIMENTS.map((s) => {
            const active = filters.sentiment === s.value;
            return (
              <button
                key={s.value}
                onClick={() =>
                  setFilters({ sentiment: active ? undefined : s.value })
                }
                className={cn(
                  "px-2 py-2 rounded-lg text-xs font-semibold ring-1 transition-all",
                  active
                    ? "bg-brand-50 ring-brand-200 text-brand-700"
                    : "bg-white ring-slate-200 text-slate-600 hover:bg-slate-50 hover:ring-slate-300",
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>
    </motion.aside>
  );
}
