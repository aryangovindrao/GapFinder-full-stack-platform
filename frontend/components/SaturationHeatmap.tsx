"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

import { cn } from "@/lib/utils";

interface SaturationHeatmapProps {
  heatmap: Record<string, Record<string, number>>;
}

function cellColor(score: number): string {
  if (score <= 0) return "bg-slate-100";
  if (score < 20) return "bg-emerald-200/70";
  if (score < 40) return "bg-emerald-400/70";
  if (score < 60) return "bg-amber-300/80";
  if (score < 80) return "bg-brand-400/85";
  return "bg-brand-600";
}

export function SaturationHeatmap({ heatmap }: SaturationHeatmapProps) {
  const { categories, weeks } = useMemo(() => {
    const cats = Object.keys(heatmap).sort();
    const weekSet = new Set<string>();
    for (const cat of cats) {
      Object.keys(heatmap[cat]).forEach((w) => weekSet.add(w));
    }
    return { categories: cats, weeks: Array.from(weekSet).sort() };
  }, [heatmap]);

  if (categories.length === 0 || weeks.length === 0) {
    return (
      <div className="glass p-6 h-[260px] flex items-center justify-center">
        <p className="text-sm text-slate-500">No saturation data yet.</p>
      </div>
    );
  }

  return (
    <div className="glass p-6">
      <header className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Saturation heatmap</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            How crowded each category is, week-by-week.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium">
          <span>Low</span>
          <div className="flex gap-0.5">
            {[15, 35, 45, 55, 70].map((s, i) => (
              <span key={i} className={cn("w-3 h-3 rounded-sm", cellColor(s))} />
            ))}
          </div>
          <span>High</span>
        </div>
      </header>

      <div className="overflow-x-auto">
        <table className="border-separate border-spacing-1">
          <thead>
            <tr>
              <th className="w-32" />
              {weeks.map((w) => (
                <th
                  key={w}
                  className="text-[10px] text-slate-400 font-medium w-7 -rotate-45 origin-bottom-left h-10"
                >
                  {w.split("-")[1]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {categories.map((cat, ri) => (
              <tr key={cat}>
                <td className="text-xs text-slate-700 pr-3 whitespace-nowrap font-medium">
                  {cat}
                </td>
                {weeks.map((w, ci) => {
                  const score = heatmap[cat]?.[w] ?? 0;
                  return (
                    <td key={w} className="w-7 h-7">
                      <motion.div
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                          duration: 0.25,
                          delay: (ri * weeks.length + ci) * 0.005,
                        }}
                        title={`${cat} · ${w}: ${score.toFixed(0)}%`}
                        className={cn(
                          "w-full h-full rounded ring-1 ring-white/40 hover:scale-110 hover:ring-slate-300 transition-transform cursor-pointer",
                          cellColor(score),
                        )}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
