"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Sparkles, TrendingUp, Users } from "lucide-react";
import { useState } from "react";

import { useGlowEffect } from "@/hooks/useGlowEffect";
import { cn, formatNumber } from "@/lib/utils";
import { type Gap, severityForScore } from "@/types";

import { SeverityBadge } from "./SeverityBadge";

interface GapCardProps {
  gap: Gap;
  index?: number;
}

function accent(score: number) {
  if (score >= 70)
    return {
      border: "before:bg-emerald-500",
      scoreBg: "bg-emerald-500",
      scoreText: "text-white",
      glow: "hover:shadow-glow-emerald",
    };
  if (score >= 40)
    return {
      border: "before:bg-amber-500",
      scoreBg: "bg-amber-500",
      scoreText: "text-white",
      glow: "hover:shadow-[0_8px_24px_-8px_rgba(245,158,11,0.45)]",
    };
  return {
    border: "before:bg-rose-500",
    scoreBg: "bg-rose-500",
    scoreText: "text-white",
    glow: "hover:shadow-[0_8px_24px_-8px_rgba(244,63,94,0.45)]",
  };
}

export function GapCard({ gap, index = 0 }: GapCardProps) {
  const [open, setOpen] = useState(false);
  const { ref, onMouseMove } = useGlowEffect<HTMLDivElement>();
  const severity = severityForScore(gap.opportunity_score);
  const a = accent(gap.opportunity_score);

  return (
    <motion.article
      ref={ref}
      onMouseMove={onMouseMove}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut", delay: index * 0.08 }}
      whileHover={{ y: -3 }}
      className={cn(
        "glass glow-card relative p-6 pl-7 transition-all overflow-hidden",
        // Left accent bar via ::before
        "before:absolute before:left-0 before:top-3 before:bottom-3 before:w-1 before:rounded-full",
        a.border,
        a.glow,
        "hover:shadow-md",
      )}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">
          {gap.category}
        </span>
        <div className="flex items-center gap-2">
          <SeverityBadge level={severity} withLabel={false} />
          <span
            className={cn(
              "text-xs font-bold px-2.5 py-0.5 rounded-md tabular-nums",
              a.scoreBg,
              a.scoreText,
            )}
          >
            {gap.opportunity_score.toFixed(0)}
          </span>
        </div>
      </div>

      <h3 className="text-base md:text-lg font-semibold text-slate-900 leading-snug">
        {gap.title}
      </h3>

      <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <TrendingUp className="w-3.5 h-3.5 text-brand-500" />
          {formatNumber(gap.complaint_frequency)} complaints
        </span>
        {gap.example_products && gap.example_products.length > 0 && (
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Users className="w-3.5 h-3.5 text-indigo-500" />
            {gap.example_products.length} products
          </span>
        )}
      </div>

      {gap.example_products && gap.example_products.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {gap.example_products.slice(0, 5).map((name) => (
            <span
              key={name}
              className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium"
            >
              {name}
            </span>
          ))}
          {gap.example_products.length > 5 && (
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-50 text-slate-500">
              +{gap.example_products.length - 5}
            </span>
          )}
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "mt-5 w-full inline-flex items-center justify-between gap-2 py-2.5 px-3 rounded-lg",
          "bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-semibold transition-colors ring-1 ring-brand-100",
        )}
      >
        <span className="inline-flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5" />
          AI Recommendation
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-4 h-4" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="mt-3 p-4 rounded-lg bg-slate-50 ring-1 ring-slate-200 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
              {gap.ai_recommendation?.trim() ||
                "No AI recommendation yet — trigger an analysis or visit /ideas to generate one."}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
