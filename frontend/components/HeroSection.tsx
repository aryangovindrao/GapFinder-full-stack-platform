"use client";

import { motion } from "framer-motion";
import { ArrowRight, PlayCircle, Sparkles, Star } from "lucide-react";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200/70 shadow-sm p-8 md:p-14 mb-10">
      {/* Background mesh + orbs */}
      <div className="orb w-[420px] h-[420px] bg-brand-300 animate-drift-1" style={{ top: -120, left: -100 }} />
      <div className="orb w-[360px] h-[360px] bg-accent-indigo/60 animate-drift-2" style={{ bottom: -140, right: -80 }} />
      <div className="orb w-60 h-60 bg-amber-300 animate-float-fast" style={{ top: "20%", right: "30%" }} />
      <div
        className="absolute inset-0 bg-grid-faint bg-grid-32 opacity-30"
        style={{
          maskImage:
            "radial-gradient(ellipse at center, black 0%, transparent 75%)",
        }}
      />

      <div className="relative grid lg:grid-cols-[1.4fr_1fr] gap-10 items-center">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="eyebrow mb-6"
          >
            <Sparkles className="w-3 h-3" />
            AI-powered market gap analysis
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.05 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tightest leading-[1.02] text-slate-900"
          >
            <span className="gradient-text">Find the gap.</span>
            <br />
            Build what's missing.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.15 }}
            className="mt-5 text-base md:text-lg text-slate-600 max-w-2xl leading-relaxed"
          >
            We scan every Product Hunt launch, cluster the complaints, and surface
            the unmet needs hiding inside them — then turn each one into a startup
            idea you can ship this weekend.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.25 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Link href="/gaps" className="btn-primary px-6 py-3">
              Explore gaps
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/ideas" className="btn-secondary px-6 py-3">
              <PlayCircle className="w-4 h-4 text-brand-500" />
              Generate an idea
            </Link>
          </motion.div>

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.35 }}
            className="mt-8 flex items-center gap-4"
          >
            <div className="flex -space-x-2">
              {["#ff6b35", "#6366f1", "#10b981", "#f59e0b"].map((c, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full ring-2 ring-white flex items-center justify-center text-[10px] font-bold text-white"
                  style={{ background: c }}
                >
                  {["PR", "DM", "JK", "AL"][i]}
                </div>
              ))}
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
                <span className="ml-1.5 text-xs font-semibold text-slate-900">4.9</span>
              </div>
              <p className="text-xs text-slate-500">
                Trusted by 2,400+ founders & indie hackers
              </p>
            </div>
          </motion.div>
        </div>

        {/* Visual mockup card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
          className="hidden lg:block"
        >
          <div className="relative">
            {/* Stacked decorative card behind */}
            <div className="absolute inset-0 rounded-2xl bg-brand-gradient blur-2xl opacity-30 scale-95" />
            <div className="relative bg-white rounded-2xl ring-1 ring-slate-200 shadow-lg p-5 rotate-1">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600">
                  Gap detected
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 font-semibold">
                  +82 score
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-900 leading-snug">
                Missing native desktop client for offline workflows
              </p>
              <p className="text-xs text-slate-500 mt-2">
                34 complaints across 5 products · developer-tools
              </p>
              <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-500" /> Trending
                </span>
                <span>2h ago</span>
              </div>
            </div>

            {/* Second smaller card */}
            <div className="absolute -bottom-6 -right-4 bg-white rounded-2xl ring-1 ring-slate-200 shadow-md p-4 w-56 -rotate-3">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-brand-500" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  AI idea
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-900 leading-snug">
                "A local-first knowledge base that syncs when reconnected…"
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
