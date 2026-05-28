"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, MessageCircle, Target, ThumbsUp } from "lucide-react";

import { useGlowEffect } from "@/hooks/useGlowEffect";
import { categoryColor, cn, formatNumber, sentimentLabel } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  index?: number;
  onSelect?: (product: Product) => void;
  onViewGaps?: (product: Product) => void;
}

export function ProductCard({
  product,
  index = 0,
  onSelect,
  onViewGaps,
}: ProductCardProps) {
  const { ref, onMouseMove } = useGlowEffect<HTMLDivElement>();
  const sentiment = sentimentLabel(product.sentiment_score);
  const catColor = categoryColor(product.category);

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      onClick={() => onSelect?.(product)}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut", delay: index * 0.08 }}
      whileHover={{ y: -3 }}
      className="glass glow-card p-5 cursor-pointer group hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <span
          className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full ring-1"
          style={{
            background: `${catColor}14`,
            color: catColor,
            borderColor: `${catColor}33`,
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: catColor }} />
          {product.category}
        </span>
        <span
          className={cn(
            "text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full",
            sentiment.classes,
          )}
        >
          {sentiment.label}
        </span>
      </div>

      <h3 className="text-base font-semibold text-slate-900 group-hover:text-brand-600 transition-colors leading-snug">
        {product.name}
      </h3>
      <p className="text-sm text-slate-600 mt-1.5 line-clamp-3 leading-relaxed">
        {product.tagline}
      </p>

      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <ThumbsUp className="w-3.5 h-3.5 text-brand-500" />
          {formatNumber(product.upvotes)}
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <MessageCircle className="w-3.5 h-3.5 text-indigo-500" />
          {formatNumber(product.comments_count)}
        </span>
        <span className="ml-auto text-slate-400">
          {new Date(product.launch_date).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          })}
        </span>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onViewGaps?.(product);
        }}
        className="mt-4 w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-semibold transition-colors ring-1 ring-brand-100"
      >
        <Target className="w-3.5 h-3.5" />
        View gaps
        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </button>
    </motion.div>
  );
}
