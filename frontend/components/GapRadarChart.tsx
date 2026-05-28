"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import type { CategorySummary } from "@/types";

interface GapRadarChartProps {
  data: CategorySummary[];
}

export function GapRadarChart({ data }: GapRadarChartProps) {
  const series = data.slice(0, 6).map((c) => ({
    category: c.category,
    gaps: c.gap_count,
    saturation: c.avg_saturation_score,
  }));

  if (series.length === 0) {
    return (
      <div className="glass p-6 h-[360px] flex items-center justify-center">
        <p className="text-sm text-slate-500">No data to chart yet.</p>
      </div>
    );
  }

  return (
    <div className="glass p-6">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900">Gap distribution by category</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Overlay of gap density (orange) vs saturation (emerald).
        </p>
      </div>
      <ResponsiveContainer width="100%" height={340}>
        <RadarChart data={series} outerRadius="78%">
          <defs>
            <linearGradient id="gapFill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff6b35" stopOpacity={0.6} />
              <stop offset="100%" stopColor="#ff8c61" stopOpacity={0.25} />
            </linearGradient>
            <linearGradient id="satFill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0.12} />
            </linearGradient>
          </defs>
          <PolarGrid stroke="rgba(15,23,42,0.08)" />
          <PolarAngleAxis
            dataKey="category"
            tick={{ fill: "#475569", fontSize: 11, fontWeight: 500 }}
          />
          <PolarRadiusAxis
            angle={30}
            tick={{ fill: "#94a3b8", fontSize: 10 }}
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
          <Radar
            name="Gaps"
            dataKey="gaps"
            stroke="#ff6b35"
            strokeWidth={2}
            fill="url(#gapFill)"
            isAnimationActive
            animationDuration={1100}
          />
          <Radar
            name="Saturation"
            dataKey="saturation"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#satFill)"
            isAnimationActive
            animationDuration={1100}
            animationBegin={250}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
