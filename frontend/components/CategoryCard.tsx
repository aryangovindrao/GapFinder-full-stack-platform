"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import Link from "next/link";

import { useGlowEffect } from "@/hooks/useGlowEffect";
import { categoryColor, cn, formatNumber } from "@/lib/utils";
import type { CategorySummary } from "@/types";

interface CategoryCardProps {
  summary: CategorySummary;
  trend?: number;
  index: number;
}

function trendIcon(trend: number) {
  if (trend > 0.05) return { Icon: ArrowUpRight, cls: "text-emerald-600 bg-emerald-50" };
  if (trend < -0.05) return { Icon: ArrowDownRight, cls: "text-rose-600 bg-rose-50" };
  return { Icon: Minus, cls: "text-slate-400 bg-slate-100" };
}

export function CategoryCard({ summary, trend = 0, index }: CategoryCardProps) {
  const { ref, onMouseMove } = useGlowEffect<HTMLDivElement>();
  const color = categoryColor(summary.category);
  const { Icon: TIcon, cls: tcls } = trendIcon(trend);
  const saturationPct = Math.min(100, Math.max(0, summary.avg_saturation_score));

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut", delay: index * 0.08 }}
      whileHover={{ y: -3 }}
      className="glass glow-card p-6 hover:shadow-md transition-shadow"
    >
      <Link
        href={`/explore?category=${encodeURIComponent(summary.category)}`}
        className="block"
      >
        <div className="flex items-center justify-between mb-4">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <span
              className="w-2.5 h-2.5 rounded-full ring-2 ring-white"
              style={{ background: color, boxShadow: `0 0 0 4px ${color}22` }}
            />
            {summary.category}
          </span>
          <span className={cn("w-7 h-7 rounded-lg flex items-center justify-center", tcls)}>
            <TIcon className="w-3.5 h-3.5" strokeWidth={2.5} />
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
              {formatNumber(summary.product_count)}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">launches</p>
          </div>
          <span className="text-xs font-semibold text-slate-600 px-2.5 py-1 rounded-full bg-slate-100">
            {summary.gap_count} gaps
          </span>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between mb-2 text-[11px] font-medium text-slate-500">
            <span>Market saturation</span>
            <span className="tabular-nums text-slate-700 font-semibold">
              {saturationPct.toFixed(0)}%
            </span>
          </div>
          <div className="relative h-2 rounded-full bg-slate-100 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${saturationPct}%` }}
              transition={{ duration: 0.9, delay: index * 0.08, ease: "easeOut" }}
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                background:
                  saturationPct > 75
                    ? "linear-gradient(90deg,#f43f5e,#f59e0b)"
                    : saturationPct > 45
                    ? "linear-gradient(90deg,#f59e0b,#ff6b35)"
                    : "linear-gradient(90deg,#10b981,#6366f1)",
              }}
            />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
