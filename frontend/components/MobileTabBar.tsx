"use client";

import { motion } from "framer-motion";
import { Compass, LayoutDashboard, Lightbulb, Target, TrendingUp } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/gaps", label: "Gaps", icon: Target },
  { href: "/trends", label: "Trends", icon: TrendingUp },
  { href: "/ideas", label: "Ideas", icon: Lightbulb },
];

export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200/70 bg-white/90 backdrop-blur-xl shadow-lg">
      <ul className="grid grid-cols-5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === "/"
              ? pathname === "/"
              : pathname.startsWith(tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                className={cn(
                  "relative flex flex-col items-center justify-center py-2.5 gap-1 text-[10px] font-medium transition-colors",
                  active ? "text-brand-600" : "text-slate-500 hover:text-slate-700",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-active"
                    transition={{ type: "spring", stiffness: 300, damping: 28 }}
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-0.5 rounded-full bg-brand-500"
                  />
                )}
                <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 2} />
                <span>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
