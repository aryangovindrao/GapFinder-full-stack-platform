"use client";

import { motion } from "framer-motion";
import { Award, BarChart3, Target } from "lucide-react";

import { useCountUp } from "@/hooks/useCountUp";
import { useGlowEffect } from "@/hooks/useGlowEffect";
import { cn } from "@/lib/utils";

interface KPIRowProps {
  totalGaps: number;
  avgSaturation: number;
  highestOpportunity: number;
}

function KPI({
  label,
  value,
  suffix,
  icon: Icon,
  tintBg,
  tintRing,
  tintText,
  index,
  decimals = 0,
}: {
  label: string;
  value: number;
  suffix?: string;
  icon: typeof Target;
  tintBg: string;
  tintRing: string;
  tintText: string;
  index: number;
  decimals?: number;
}) {
  const { ref, onMouseMove } = useGlowEffect<HTMLDivElement>();
  const counted = useCountUp(value, { duration: 1400, decimals });
  return (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut", delay: index * 0.08 }}
      whileHover={{ y: -3 }}
      className="glass glow-card p-6 flex items-center gap-5 hover:shadow-md transition-shadow"
    >
      <div
        className={cn(
          "w-14 h-14 rounded-2xl flex items-center justify-center ring-1",
          tintBg,
          tintRing,
        )}
      >
        <Icon className={cn("w-7 h-7", tintText)} />
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">{label}</p>
        <p className="text-3xl font-bold text-slate-900 tabular-nums mt-1 tracking-tight">
          {counted.toLocaleString(undefined, {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          })}
          {suffix && (
            <span className="text-base text-slate-400 font-medium ml-1">{suffix}</span>
          )}
        </p>
      </div>
    </motion.div>
  );
}

export function GapKPIRow({
  totalGaps,
  avgSaturation,
  highestOpportunity,
}: KPIRowProps) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
      <KPI
        label="Total gaps found"
        value={totalGaps}
        icon={Target}
        tintBg="bg-brand-50"
        tintRing="ring-brand-100"
        tintText="text-brand-600"
        index={0}
      />
      <KPI
        label="Avg saturation"
        value={avgSaturation}
        suffix="%"
        decimals={1}
        icon={BarChart3}
        tintBg="bg-indigo-50"
        tintRing="ring-indigo-100"
        tintText="text-indigo-600"
        index={1}
      />
      <KPI
        label="Top opportunity"
        value={highestOpportunity}
        suffix=" / 100"
        decimals={0}
        icon={Award}
        tintBg="bg-emerald-50"
        tintRing="ring-emerald-100"
        tintText="text-emerald-600"
        index={2}
      />
    </section>
  );
}
