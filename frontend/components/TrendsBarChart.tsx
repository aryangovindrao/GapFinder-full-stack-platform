"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { Trend } from "@/types";

interface TrendsBarChartProps {
  trends: Trend[];
}

export function TrendsBarChart({ trends }: TrendsBarChartProps) {
  const data = useMemo(() => {
    const byMonth = new Map<string, { month: string; launches: number; gaps: number }>();
    for (const t of trends) {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const row = byMonth.get(key) ?? { month: key, launches: 0, gaps: 0 };
      row.launches += t.launch_count;
      row.gaps += t.gap_count;
      byMonth.set(key, row);
    }
    return Array.from(byMonth.values()).sort((a, b) =>
      a.month.localeCompare(b.month),
    );
  }, [trends]);

  if (data.length === 0) {
    return (
      <div className="glass p-6 h-[340px] flex items-center justify-center">
        <p className="text-sm text-slate-500">No monthly data yet.</p>
      </div>
    );
  }

  return (
    <div className="glass p-6">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900">
          Launches vs gaps per month
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Compare new product launches against detected unmet needs.
        </p>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ top: 8, right: 12, bottom: 8, left: -8 }}>
          <defs>
            <linearGradient id="barBrand" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff6b35" stopOpacity={1} />
              <stop offset="100%" stopColor="#ed5125" stopOpacity={0.8} />
            </linearGradient>
            <linearGradient id="barIndigo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={1} />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.8} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(15,23,42,0.06)" strokeDasharray="4 4" />
          <XAxis
            dataKey="month"
            tick={{ fill: "#64748b", fontSize: 11 }}
            stroke="rgba(15,23,42,0.08)"
          />
          <YAxis
            tick={{ fill: "#64748b", fontSize: 11 }}
            stroke="rgba(15,23,42,0.08)"
          />
          <Tooltip
            cursor={{ fill: "rgba(255,107,53,0.05)" }}
            contentStyle={{
              background: "white",
              border: "1px solid rgba(15,23,42,0.08)",
              borderRadius: 12,
              color: "#0f172a",
              fontSize: 12,
              boxShadow: "0 4px 20px -4px rgba(15,23,42,0.15)",
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11, color: "#475569", paddingTop: 8 }} />
          <Bar
            dataKey="launches"
            fill="url(#barBrand)"
            radius={[8, 8, 0, 0]}
            isAnimationActive
            animationDuration={900}
          />
          <Bar
            dataKey="gaps"
            fill="url(#barIndigo)"
            radius={[8, 8, 0, 0]}
            isAnimationActive
            animationDuration={900}
            animationBegin={200}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
