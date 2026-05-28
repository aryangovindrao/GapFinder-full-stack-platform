"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";

import { FilterSidebar } from "@/components/FilterSidebar";
import { ProductCard } from "@/components/ProductCard";
import { ProductDetailDrawer } from "@/components/ProductDetailDrawer";
import { SkeletonGrid } from "@/components/SkeletonCard";
import { useDebounce } from "@/hooks/useDebounce";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";
import type { Product } from "@/types";

export default function ExplorePage() {
  const filters = useAppStore((s) => s.productFilters);
  const setFilters = useAppStore((s) => s.setProductFilters);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Product | null>(null);

  const debouncedSearch = useDebounce(filters.search ?? "", 300);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filters.category, filters.min_upvotes, filters.sentiment]);

  const categoriesQ = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.listCategories(),
  });

  const productsQ = useQuery({
    queryKey: [
      "products",
      {
        ...filters,
        search: debouncedSearch || undefined,
        page,
        limit: 18,
      },
    ],
    queryFn: () =>
      api.listProducts({
        ...filters,
        search: debouncedSearch || undefined,
        page,
        limit: 18,
      }),
    placeholderData: (prev) => prev,
  });

  const products = productsQ.data?.items ?? [];
  const total = productsQ.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / 18));

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <header className="mb-8">
        <span className="eyebrow mb-3">Marketplace</span>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tightest">
          <span className="gradient-text">Explore products</span>
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          {total > 0
            ? `Browse ${total.toLocaleString()} products scraped from Product Hunt.`
            : "Browse products scraped from Product Hunt."}
        </p>
      </header>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="search"
          placeholder="Search products by name or tagline…"
          value={filters.search ?? ""}
          onChange={(e) => setFilters({ search: e.target.value })}
          className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white ring-1 ring-slate-200 text-sm text-slate-900 placeholder:text-slate-400 glow-focus shadow-sm"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
        <FilterSidebar
          categories={(categoriesQ.data ?? []).map((c) => c.category)}
        />

        <div>
          {productsQ.isLoading ? (
            <SkeletonGrid count={6} />
          ) : products.length === 0 ? (
            <div className="glass p-12 text-center">
              <p className="text-slate-500">No products match these filters.</p>
            </div>
          ) : (
            <>
              <div className="masonry">
                {products.map((p, i) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    index={i}
                    onSelect={setSelected}
                    onViewGaps={() => setSelected(p)}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="btn-secondary px-3 py-1.5 text-sm"
                  >
                    Prev
                  </button>
                  <span className="text-sm text-slate-600 tabular-nums px-3 font-medium">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    className="btn-secondary px-3 py-1.5 text-sm"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <ProductDetailDrawer product={selected} onClose={() => setSelected(null)} />
    </motion.div>
  );
}
