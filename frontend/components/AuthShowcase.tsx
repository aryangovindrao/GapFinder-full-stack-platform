"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Quote, Sparkles, Star, Target, TrendingUp } from "lucide-react";

export function AuthShowcase() {
  return (
    <div className="relative hidden lg:flex flex-col justify-between overflow-hidden p-12 xl:p-16 bg-gradient-to-br from-brand-50/60 via-white to-indigo-50/30">
      {/* Background mesh */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full bg-brand-300/50 blur-[120px] animate-drift-1" />
        <div className="absolute top-1/3 -right-24 w-[480px] h-[480px] rounded-full bg-indigo-300/40 blur-[120px] animate-drift-2" />
        <div className="absolute -bottom-32 left-1/4 w-[420px] h-[420px] rounded-full bg-amber-200/40 blur-[120px] animate-float-fast" />
        <div
          className="absolute inset-0 bg-grid-faint bg-grid-32 opacity-50"
          style={{
            maskImage:
              "radial-gradient(ellipse at center, black 0%, transparent 80%)",
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center gap-2.5"
      >
        <div className="relative w-10 h-10 rounded-xl bg-brand-gradient flex items-center justify-center shadow-brand">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <span className="text-slate-900 font-semibold tracking-tight text-lg">
          GapFinder
        </span>
      </motion.div>

      <div className="max-w-lg">
        <motion.span
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="eyebrow mb-6"
        >
          <Sparkles className="w-3 h-3" />
          AI-powered platform
        </motion.span>

        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="text-4xl xl:text-5xl font-bold tracking-tightest leading-[1.05] text-slate-900"
        >
          <span className="gradient-text">Find the gap.</span>
          <br />
          Build the future.
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.2 }}
          className="mt-5 text-slate-600 text-base xl:text-lg leading-relaxed"
        >
          Scan every Product Hunt launch, cluster the complaints, and surface
          the unmet needs hiding inside them — then turn each one into a
          startup idea you can ship.
        </motion.p>

        {/* Feature list */}
        <motion.ul
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.06, delayChildren: 0.25 } },
          }}
          className="mt-7 space-y-2.5"
        >
          {[
            "Automated weekly gap detection across 12+ categories",
            "AI-generated startup pitches in under 30 seconds",
            "Real-time saturation heatmaps to time your launch",
          ].map((line) => (
            <motion.li
              key={line}
              variants={{
                hidden: { opacity: 0, x: -8 },
                visible: { opacity: 1, x: 0 },
              }}
              className="flex items-start gap-2.5 text-sm text-slate-700"
            >
              <CheckCircle2 className="w-4.5 h-4.5 text-brand-500 mt-0.5 shrink-0" />
              <span>{line}</span>
            </motion.li>
          ))}
        </motion.ul>
      </div>

      {/* Testimonial card */}
      <motion.figure
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.45 }}
        className="relative max-w-md"
      >
        <div className="glass-strong p-6">
          <div className="flex items-center gap-1 mb-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <Quote className="w-6 h-6 text-brand-500 mb-2" />
          <blockquote className="text-slate-800 text-sm leading-relaxed">
            "I went from a blank Saturday to a validated startup pitch in 45
            minutes. The gap clustering is uncanny — it surfaced a pain point
            I never would have spotted on my own."
          </blockquote>
          <figcaption className="mt-4 flex items-center gap-3 pt-4 border-t border-slate-100">
            <div className="w-10 h-10 rounded-full bg-brand-gradient flex items-center justify-center text-xs font-bold text-white shadow-brand">
              PR
            </div>
            <div>
              <p className="text-sm text-slate-900 font-semibold">Priya R.</p>
              <p className="text-xs text-slate-500">Indie founder · Bangalore</p>
            </div>
          </figcaption>
        </div>

        {/* Decorative pill behind testimonial */}
        <div className="absolute -top-3 -right-3 px-3 py-1.5 rounded-full bg-white shadow-md ring-1 ring-slate-200 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1.5">
          <Target className="w-3 h-3 text-brand-500" />
          16 gaps detected
        </div>
        <div className="absolute -bottom-3 -left-3 px-3 py-1.5 rounded-full bg-white shadow-md ring-1 ring-slate-200 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1.5">
          <TrendingUp className="w-3 h-3 text-indigo-500" />
          12 weeks trend
        </div>
      </motion.figure>
    </div>
  );
}
