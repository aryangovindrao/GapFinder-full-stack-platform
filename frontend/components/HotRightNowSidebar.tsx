"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { useMemo } from "react";
import { Line, LineChart, ResponsiveContainer } from "recharts";

import { categoryColor } from "@/lib/utils";
import type { Trend } from "@/types";

interface HotRightNowSidebarProps {
  trends: Trend[];
}

interface Rising {
  category: string;
  delta: number;
  spark: { v: number }[];
  currentSat: number;
}

export function HotRightNowSidebar({ trends }: HotRightNowSidebarProps) {
  const rising: Rising[] = useMemo(() => {
    const byCat = new Map<string, Trend[]>();
    for (const t of trends) {
      const arr = byCat.get(t.category) ?? [];
      arr.push(t);
      byCat.set(t.category, arr);
    }
    const out: Rising[] = [];
    for (const [cat, list] of byCat) {
      const sorted = list.sort((a, b) => a.date.localeCompare(b.date));
      const first = sorted[0]?.saturation ?? 0;
      const last = sorted[sorted.length - 1]?.saturation ?? 0;
      out.push({
        category: cat,
        delta: last - first,
        spark: sorted.map((t) => ({ v: t.launch_count })),
        currentSat: last,
      });
    }
    return out.sort((a, b) => b.delta - a.delta).slice(0, 5);
  }, [trends]);

  return (
    <aside className="glass p-6">
      <header className="flex items-center gap-2 mb-5">
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-brand-50 ring-1 ring-brand-100">
          <Flame className="w-4 h-4 text-brand-500" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Hot right now</h3>
          <p className="text-[11px] text-slate-500">Top week-over-week movers</p>
        </div>
      </header>

      {rising.length === 0 ? (
        <p className="text-sm text-slate-500">No rising categories yet.</p>
      ) : (
        <motion.ul
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
          className="space-y-4"
        >
          {rising.map((r, i) => {
            const color = categoryColor(r.category);
            const positive = r.delta >= 0;
            return (
              <motion.li
                key={r.category}
                variants={{
                  hidden: { opacity: 0, x: 10 },
                  visible: { opacity: 1, x: 0 },
                }}
                className="flex items-center gap-3 group"
              >
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-slate-100 text-[10px] font-bold text-slate-500 tabular-nums">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-900 truncate font-semibold">
                    {r.category}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {r.currentSat.toFixed(0)}% saturation ·{" "}
                    <span
                      className={
                        positive
                          ? "text-emerald-600 font-semibold"
                          : "text-rose-600 font-semibold"
                      }
                    >
                      {positive ? "+" : ""}
                      {r.delta.toFixed(1)}
                    </span>
                  </p>
                </div>
                <div className="w-[64px] h-8">
                  <ResponsiveContainer>
                    <LineChart data={r.spark}>
                      <Line
                        type="monotone"
                        dataKey="v"
                        stroke={color}
                        strokeWidth={1.75}
                        dot={false}
                        isAnimationActive
                        animationDuration={700}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </motion.li>
            );
          })}
        </motion.ul>
      )}
    </aside>
  );
}
