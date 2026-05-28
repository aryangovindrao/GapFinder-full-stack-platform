"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Lightbulb, Package, Target, type LucideIcon } from "lucide-react";

import { useCountUp } from "@/hooks/useCountUp";
import { useGlowEffect } from "@/hooks/useGlowEffect";
import { cn, formatNumber } from "@/lib/utils";

interface StatProps {
  label: string;
  value: number;
  delta?: string;
  icon: LucideIcon;
  tint: "brand" | "indigo" | "emerald";
  index: number;
}

const tintMap = {
  brand: {
    bg: "bg-brand-50",
    ring: "ring-brand-100",
    text: "text-brand-600",
    chip: "text-brand-700 bg-brand-50",
  },
  indigo: {
    bg: "bg-indigo-50",
    ring: "ring-indigo-100",
    text: "text-indigo-600",
    chip: "text-indigo-700 bg-indigo-50",
  },
  emerald: {
    bg: "bg-emerald-50",
    ring: "ring-emerald-100",
    text: "text-emerald-600",
    chip: "text-emerald-700 bg-emerald-50",
  },
};

function Stat({ label, value, delta, icon: Icon, tint, index }: StatProps) {
  const count = useCountUp(value, { duration: 1500 });
  const { ref, onMouseMove } = useGlowEffect<HTMLDivElement>();
  const t = tintMap[tint];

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
      <div className="flex items-start justify-between mb-5">
        <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center ring-1", t.bg, t.ring)}>
          <Icon className={cn("w-[22px] h-[22px]", t.text)} />
        </div>
        {delta && (
          <span className={cn("inline-flex items-center gap-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-full", t.chip)}>
            <ArrowUpRight className="w-3 h-3" />
            {delta}
          </span>
        )}
      </div>
      <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">{label}</p>
      <p className="text-3xl md:text-4xl font-bold text-slate-900 tabular-nums tracking-tight mt-1">
        {formatNumber(count)}
      </p>
    </motion.div>
  );
}

interface StatsBarProps {
  productsScanned: number;
  gapsDetected: number;
  ideasGenerated: number;
}

export function StatsBar({
  productsScanned,
  gapsDetected,
  ideasGenerated,
}: StatsBarProps) {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-12">
      <Stat
        label="Products scanned"
        value={productsScanned}
        delta="12%"
        icon={Package}
        tint="indigo"
        index={0}
      />
      <Stat
        label="Gaps detected"
        value={gapsDetected}
        delta="8%"
        icon={Target}
        tint="brand"
        index={1}
      />
      <Stat
        label="Ideas generated"
        value={ideasGenerated}
        icon={Lightbulb}
        tint="emerald"
        index={2}
      />
    </section>
  );
}
