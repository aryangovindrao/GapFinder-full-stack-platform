"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { categoryColor } from "@/lib/utils";
import type { Trend } from "@/types";

interface TrendsAreaChartProps {
  trends: Trend[];
}

export function TrendsAreaChart({ trends }: TrendsAreaChartProps) {
  const { data, categories } = useMemo(() => {
    const byWeek = new Map<string, Record<string, number | string>>();
    const cats = new Set<string>();
    for (const t of trends) {
      cats.add(t.category);
      const key = t.date;
      const row = byWeek.get(key) ?? { date: key };
      row[t.category] = t.launch_count;
      byWeek.set(key, row);
    }
    return {
      data: Array.from(byWeek.values()).sort((a, b) =>
        String(a.date).localeCompare(String(b.date)),
      ),
      categories: Array.from(cats),
    };
  }, [trends]);

  if (data.length === 0) {
    return (
      <div className="glass p-6 h-[340px] flex items-center justify-center">
        <p className="text-sm text-slate-500">No trend data yet.</p>
      </div>
    );
  }

  return (
    <div className="glass p-6">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900">Launch volume over time</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Stacked per category — taller stacks mean more activity.
        </p>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 8, left: -8 }}>
          <defs>
            {categories.map((c) => {
              const color = categoryColor(c);
              return (
                <linearGradient key={c} id={`grad-${c}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.55} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.02} />
                </linearGradient>
              );
            })}
          </defs>
          <CartesianGrid stroke="rgba(15,23,42,0.06)" strokeDasharray="4 4" />
          <XAxis
            dataKey="date"
            tick={{ fill: "#64748b", fontSize: 11 }}
            stroke="rgba(15,23,42,0.08)"
          />
          <YAxis
            tick={{ fill: "#64748b", fontSize: 11 }}
            stroke="rgba(15,23,42,0.08)"
          />
          <Tooltip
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
          {categories.map((c) => (
            <Area
              key={c}
              type="monotone"
              dataKey={c}
              stackId="1"
              stroke={categoryColor(c)}
              strokeWidth={2}
              fill={`url(#grad-${c})`}
              isAnimationActive
              animationDuration={900}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
