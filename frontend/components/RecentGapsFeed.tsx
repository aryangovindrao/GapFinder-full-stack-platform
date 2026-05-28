"use client";

import { motion } from "framer-motion";
import { ArrowRight, ChevronRight } from "lucide-react";
import Link from "next/link";

import { useGlowEffect } from "@/hooks/useGlowEffect";
import { categoryColor, cn, formatNumber } from "@/lib/utils";
import { type Gap, severityForScore } from "@/types";

import { SeverityBadge } from "./SeverityBadge";

interface RecentGapsFeedProps {
  gaps: Gap[];
}

export function RecentGapsFeed({ gaps }: RecentGapsFeedProps) {
  return (
    <div className="glass p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Recent gaps</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Latest unmet needs surfaced from clustered complaints.
          </p>
        </div>
        <Link
          href="/gaps"
          className="text-xs text-brand-600 hover:text-brand-700 inline-flex items-center gap-1 transition-colors font-semibold"
        >
          View all <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {gaps.length === 0 ? (
        <p className="text-sm text-slate-500 py-12 text-center">
          No gaps detected yet. Trigger an analysis from the Gaps page.
        </p>
      ) : (
        <motion.ul
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.05 } },
          }}
          className="space-y-2 max-h-[440px] overflow-y-auto pr-1 -mr-1"
        >
          {gaps.map((gap) => (
            <FeedRow key={gap.id} gap={gap} />
          ))}
        </motion.ul>
      )}
    </div>
  );
}

function FeedRow({ gap }: { gap: Gap }) {
  const { ref, onMouseMove } = useGlowEffect<HTMLLIElement>();
  const color = categoryColor(gap.category);
  const severity = severityForScore(gap.opportunity_score);

  return (
    <motion.li
      ref={ref}
      onMouseMove={onMouseMove}
      variants={{
        hidden: { opacity: 0, x: -10 },
        visible: { opacity: 1, x: 0 },
      }}
      whileHover={{ x: 4 }}
      className={cn(
        "glow-card group flex items-start gap-3 p-4 rounded-xl ring-1 ring-slate-200/60 bg-white",
        "hover:ring-slate-300 hover:shadow-sm transition-all cursor-pointer",
      )}
    >
      <span
        className="w-1 self-stretch rounded-full"
        style={{ background: color }}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <SeverityBadge level={severity} withLabel={false} />
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
            {gap.category}
          </span>
        </div>
        <p className="text-sm text-slate-900 font-semibold line-clamp-2 leading-snug">
          {gap.title}
        </p>
        <p className="text-xs text-slate-500 mt-1">
          <span className="font-medium text-slate-700">
            {formatNumber(gap.complaint_frequency)}
          </span>{" "}
          complaints ·{" "}
          <span className="font-medium text-brand-600">
            {gap.opportunity_score.toFixed(0)}
          </span>{" "}
          opportunity
        </p>
      </div>
      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-brand-500 transition-colors mt-1" />
    </motion.li>
  );
}
