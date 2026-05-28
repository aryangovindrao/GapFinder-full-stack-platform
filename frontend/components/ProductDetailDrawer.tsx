"use client";

import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, MessageCircle, ThumbsUp, X } from "lucide-react";
import { useEffect } from "react";

import { api } from "@/lib/api";
import { categoryColor, cn, formatNumber, sentimentLabel } from "@/lib/utils";
import type { Product } from "@/types";

import { SkeletonLine } from "./SkeletonCard";

interface ProductDetailDrawerProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDetailDrawer({ product, onClose }: ProductDetailDrawerProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const detailQ = useQuery({
    queryKey: ["product", product?.id],
    queryFn: () => api.getProduct(product!.id),
    enabled: !!product,
  });

  return (
    <AnimatePresence>
      {product && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm"
            aria-hidden
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 220 }}
            className="fixed top-0 right-0 z-50 h-full w-full sm:w-[500px] bg-white border-l border-slate-200 shadow-xl overflow-y-auto"
          >
            <DrawerContent product={product} detail={detailQ.data} loading={detailQ.isLoading} onClose={onClose} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function DrawerContent({
  product,
  detail,
  loading,
  onClose,
}: {
  product: Product;
  detail?: Awaited<ReturnType<typeof api.getProduct>>;
  loading: boolean;
  onClose: () => void;
}) {
  const sentiment = sentimentLabel(product.sentiment_score);
  const color = categoryColor(product.category);
  const topComplaints = (detail?.comments ?? [])
    .filter((c) => c.sentiment !== null && (c.sentiment ?? 0) < -0.1)
    .sort((a, b) => b.upvotes - a.upvotes)
    .slice(0, 5);

  return (
    <div className="relative">
      <header className="sticky top-0 z-10 flex items-center justify-between p-4 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
        <span
          className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-full ring-1"
          style={{
            background: `${color}14`,
            color,
            borderColor: `${color}33`,
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
          {product.category}
        </span>
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 leading-tight tracking-tight">
            {product.name}
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">{product.tagline}</p>

          <div className="flex items-center gap-4 mt-4 text-sm">
            <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
              <ThumbsUp className="w-4 h-4 text-brand-500" />
              {formatNumber(product.upvotes)}
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
              <MessageCircle className="w-4 h-4 text-indigo-500" />
              {formatNumber(product.comments_count)}
            </span>
            <span className={cn("text-[11px] px-2 py-0.5 rounded-full font-semibold", sentiment.classes)}>
              {sentiment.label}
            </span>
          </div>

          {product.ph_url && (
            <a
              href={product.ph_url}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-xs text-brand-600 hover:text-brand-700 transition-colors font-semibold"
            >
              View on Product Hunt
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {detail?.description && (
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              About
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {detail.description}
            </p>
          </section>
        )}

        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Top complaints
          </h3>
          {loading ? (
            <div className="space-y-2">
              <SkeletonLine className="h-4 w-full" />
              <SkeletonLine className="h-4 w-5/6" />
              <SkeletonLine className="h-4 w-3/4" />
            </div>
          ) : topComplaints.length === 0 ? (
            <p className="text-sm text-slate-500">No negative comments detected.</p>
          ) : (
            <ul className="space-y-2">
              {topComplaints.map((c) => (
                <li
                  key={c.id}
                  className="p-3.5 rounded-lg bg-rose-50/60 ring-1 ring-rose-100 text-sm text-slate-700"
                >
                  <p className="line-clamp-4 leading-relaxed">{c.body}</p>
                  <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500">
                    {c.author && <span>@{c.author}</span>}
                    <span>↑ {c.upvotes}</span>
                    {c.sentiment !== null && (
                      <span className="text-rose-600 font-medium">
                        sentiment {(c.sentiment ?? 0).toFixed(2)}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Related gaps
          </h3>
          {loading ? (
            <SkeletonLine className="h-4 w-3/4" />
          ) : !detail?.associated_gap_ids || detail.associated_gap_ids.length === 0 ? (
            <p className="text-sm text-slate-500">No related gaps yet.</p>
          ) : (
            <ul className="space-y-2">
              {detail.associated_gap_ids.map((id) => (
                <li
                  key={id}
                  className="p-3 rounded-lg bg-slate-50 ring-1 ring-slate-200 text-xs text-slate-600 font-mono break-all"
                >
                  {id}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
