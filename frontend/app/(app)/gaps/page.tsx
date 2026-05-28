"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Loader2, RefreshCcw } from "lucide-react";
import { useMemo, useState } from "react";

import { GapCard } from "@/components/GapCard";
import { GapKPIRow } from "@/components/GapKPIRow";
import { GapRadarChart } from "@/components/GapRadarChart";
import { SkeletonCard, SkeletonGrid } from "@/components/SkeletonCard";
import { api } from "@/lib/api";
import { useAppStore } from "@/store/useAppStore";

export default function GapsPage() {
  const [category, setCategory] = useState<string>("");
  const [priority, setPriority] = useState<"" | "HIGH" | "MEDIUM" | "LOW">("");
  const queryClient = useQueryClient();
  const pushNotification = useAppStore((s) => s.pushNotification);

  const categoriesQ = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.listCategories(),
  });

  const gapsQ = useQuery({
    queryKey: ["gaps", { category, priority, page: 1, limit: 30 }],
    queryFn: () =>
      api.listGaps({
        category: category || undefined,
        priority: priority || undefined,
        page: 1,
        limit: 30,
      }),
  });

  const analyzeMut = useMutation({
    mutationFn: () => api.triggerAnalysis(category || "developer-tools"),
    onSuccess: (data) => {
      pushNotification({
        title: "Analysis started",
        message: `Background pipeline ${data.task_id.slice(0, 8)} kicked off.`,
        level: "info",
      });
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["gaps"] });
        queryClient.invalidateQueries({ queryKey: ["categories"] });
      }, 5000);
    },
    onError: (e: Error) => {
      pushNotification({
        title: "Analysis failed",
        message: e.message,
        level: "error",
      });
    },
  });

  const gaps = gapsQ.data?.items ?? [];

  const kpis = useMemo(() => {
    const total = gaps.length;
    const avgSat =
      (categoriesQ.data?.reduce((a, c) => a + c.avg_saturation_score, 0) ?? 0) /
      Math.max(1, categoriesQ.data?.length ?? 1);
    const top = gaps.reduce(
      (max, g) => Math.max(max, g.opportunity_score),
      0,
    );
    return { total, avgSat, top };
  }, [gaps, categoriesQ.data]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow mb-3">Insights</span>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tightest">
            <span className="gradient-text">Gap analysis</span>
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Clustered complaints, ranked by opportunity score.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white ring-1 ring-slate-200 text-sm text-slate-900 glow-focus shadow-xs"
          >
            <option value="">All categories</option>
            {(categoriesQ.data ?? []).map((c) => (
              <option key={c.category}>{c.category}</option>
            ))}
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as typeof priority)}
            className="px-3 py-2 rounded-lg bg-white ring-1 ring-slate-200 text-sm text-slate-900 glow-focus shadow-xs"
          >
            <option value="">Any priority</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
          <button
            onClick={() => analyzeMut.mutate()}
            disabled={analyzeMut.isPending}
            className="btn-primary"
          >
            {analyzeMut.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCcw className="w-4 h-4" />
            )}
            Run analysis
          </button>
        </div>
      </header>

      <GapKPIRow
        totalGaps={kpis.total}
        avgSaturation={kpis.avgSat}
        highestOpportunity={kpis.top}
      />

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-6 mb-6">
        <div>
          {gapsQ.isLoading ? (
            <SkeletonGrid count={6} />
          ) : gaps.length === 0 ? (
            <div className="glass p-12 text-center">
              <p className="text-slate-500">
                No gaps yet. Run an analysis to populate this view.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {gaps.map((g, i) => (
                <GapCard key={g.id} gap={g} index={i} />
              ))}
            </div>
          )}
        </div>

        {categoriesQ.isLoading ? (
          <SkeletonCard lines={6} />
        ) : (
          <GapRadarChart data={categoriesQ.data ?? []} />
        )}
      </div>
    </motion.div>
  );
}
