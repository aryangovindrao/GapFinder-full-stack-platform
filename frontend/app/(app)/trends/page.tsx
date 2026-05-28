"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useMemo } from "react";

import { HotRightNowSidebar } from "@/components/HotRightNowSidebar";
import { SaturationHeatmap } from "@/components/SaturationHeatmap";
import { SkeletonCard } from "@/components/SkeletonCard";
import { TrendsAreaChart } from "@/components/TrendsAreaChart";
import { TrendsBarChart } from "@/components/TrendsBarChart";
import { api } from "@/lib/api";
import type { Trend } from "@/types";

export default function TrendsPage() {
  const trendsQ = useQuery({
    queryKey: ["trends", { weeks_back: 12 }],
    queryFn: () => api.listTrends({ weeks_back: 12 }),
  });

  const normalized: Trend[] = useMemo(() => {
    const raw = (trendsQ.data?.items ?? []) as Array<
      Trend & { week_start?: string; saturation_score?: number }
    >;
    return raw.map((t) => ({
      category: t.category,
      date: (t.date || t.week_start) as string,
      launch_count: t.launch_count,
      gap_count: t.gap_count,
      saturation:
        t.saturation ?? (t.saturation_score as number | undefined) ?? 0,
    }));
  }, [trendsQ.data]);

  const heatmap = trendsQ.data?.heatmap ?? {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <header className="mb-8">
        <span className="eyebrow mb-3">Analytics</span>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tightest">
          <span className="gradient-text">Trend analytics</span>
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          Weekly launch volume, gap density, and category saturation.
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 mb-6">
        <div className="space-y-6">
          {trendsQ.isLoading ? (
            <SkeletonCard lines={6} />
          ) : (
            <TrendsAreaChart trends={normalized} />
          )}

          {trendsQ.isLoading ? (
            <SkeletonCard lines={6} />
          ) : (
            <TrendsBarChart trends={normalized} />
          )}
        </div>

        {trendsQ.isLoading ? (
          <SkeletonCard lines={5} />
        ) : (
          <HotRightNowSidebar trends={normalized} />
        )}
      </div>

      {trendsQ.isLoading ? (
        <SkeletonCard lines={8} />
      ) : (
        <SaturationHeatmap heatmap={heatmap} />
      )}
    </motion.div>
  );
}
