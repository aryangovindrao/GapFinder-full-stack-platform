"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";

import { CategoryCard } from "@/components/CategoryCard";
import { HeroSection } from "@/components/HeroSection";
import { RecentGapsFeed } from "@/components/RecentGapsFeed";
import { SkeletonCard, SkeletonGrid, SkeletonStat } from "@/components/SkeletonCard";
import { StatsBar } from "@/components/StatsBar";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";

export default function DashboardPage() {
  const savedIdeas = useAppStore((s) => s.savedIdeas);

  const categoriesQ = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.listCategories(),
  });
  const gapsQ = useQuery({
    queryKey: ["gaps", { page: 1, limit: 8 }],
    queryFn: () => api.listGaps({ page: 1, limit: 8 }),
  });
  const healthQ = useQuery({
    queryKey: ["health"],
    queryFn: () => api.health(),
    staleTime: 60_000,
  });

  const productsScanned = healthQ.data?.products_count ?? 0;
  const gapsDetected =
    categoriesQ.data?.reduce((acc, c) => acc + c.gap_count, 0) ?? 0;
  const ideasGenerated = savedIdeas.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <HeroSection />

      {healthQ.isLoading ? (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-12">
          <SkeletonStat />
          <SkeletonStat />
          <SkeletonStat />
        </section>
      ) : (
        <StatsBar
          productsScanned={productsScanned}
          gapsDetected={gapsDetected}
          ideasGenerated={ideasGenerated}
        />
      )}

      <section className="mb-12">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
              Trending categories
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Where launches are clustering this week.
            </p>
          </div>
        </div>

        {categoriesQ.isLoading ? (
          <SkeletonGrid count={6} />
        ) : categoriesQ.data && categoriesQ.data.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categoriesQ.data.slice(0, 6).map((c, i) => (
              <CategoryCard key={c.category} summary={c} index={i} />
            ))}
          </div>
        ) : (
          <div className="glass p-10 text-center">
            <p className="text-sm text-slate-500">
              No categories scanned yet. Trigger an analysis from the Gaps page.
            </p>
          </div>
        )}
      </section>

      <section className="mb-10">
        {gapsQ.isLoading ? (
          <SkeletonCard lines={6} />
        ) : (
          <RecentGapsFeed gaps={gapsQ.data?.items ?? []} />
        )}
      </section>
    </motion.div>
  );
}
