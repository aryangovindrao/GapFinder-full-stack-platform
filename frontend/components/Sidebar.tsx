"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  Compass,
  LayoutDashboard,
  Lightbulb,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/gaps", label: "Gaps", icon: Target },
  { href: "/trends", label: "Trends", icon: TrendingUp },
  { href: "/ideas", label: "Ideas", icon: Lightbulb },
];

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggle = useAppStore((s) => s.toggleSidebar);

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 248 }}
      transition={{ type: "spring", stiffness: 240, damping: 28 }}
      className="hidden md:flex flex-col h-screen sticky top-0 border-r border-slate-200/70 bg-white/80 backdrop-blur-xl z-30"
    >
      <div className="flex items-center gap-2.5 h-16 px-4 border-b border-slate-200/70">
        <div className="relative w-9 h-9 rounded-xl bg-brand-gradient flex items-center justify-center shadow-brand">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
              className="text-slate-900 font-semibold tracking-tight whitespace-nowrap text-[15px]"
            >
              GapFinder
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1">
        {!collapsed && (
          <p className="px-3 mb-2 text-[10px] uppercase tracking-[0.12em] font-semibold text-slate-400">
            Workspace
          </p>
        )}
        {NAV.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                active
                  ? "text-brand-700"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80",
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active-pill"
                  transition={{ type: "spring", stiffness: 300, damping: 28 }}
                  className="absolute inset-0 rounded-xl bg-brand-50 ring-1 ring-brand-200/70"
                />
              )}
              <Icon
                className={cn(
                  "relative w-[18px] h-[18px] shrink-0 transition-colors",
                  active ? "text-brand-600" : "text-slate-500 group-hover:text-slate-700",
                )}
              />
              <AnimatePresence initial={false}>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.18 }}
                    className="relative whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {active && !collapsed && (
                <motion.span
                  layoutId="sidebar-active-dot"
                  transition={{ type: "spring", stiffness: 300, damping: 28 }}
                  className="ml-auto relative w-1.5 h-1.5 rounded-full bg-brand-500 shadow-brand"
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Upgrade card */}
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="mx-3 mb-3 p-4 rounded-xl bg-gradient-to-br from-brand-50 to-brand-100/70 ring-1 ring-brand-200/60"
          >
            <p className="text-xs font-semibold text-brand-800">Pro plan</p>
            <p className="text-[11px] text-brand-700/80 mt-0.5 leading-relaxed">
              Unlock unlimited analyses, real-time alerts & priority support.
            </p>
            <button className="mt-3 w-full text-[11px] font-semibold py-1.5 rounded-lg bg-white text-brand-700 ring-1 ring-brand-200/80 hover:bg-brand-50 transition-colors">
              Upgrade →
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={toggle}
        className="mx-3 mb-3 flex items-center justify-center gap-2 py-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100/80 transition-colors"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <motion.span
          animate={{ rotate: collapsed ? 180 : 0 }}
          transition={{ duration: 0.25 }}
        >
          <ChevronLeft className="w-4 h-4" />
        </motion.span>
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-xs font-medium"
            >
              Collapse
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </motion.aside>
  );
}
