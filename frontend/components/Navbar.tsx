"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bell, Command, Search } from "lucide-react";
import { useState } from "react";

import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

import { UserMenu } from "./UserMenu";

export function Navbar() {
  const notifications = useAppStore((s) => s.notifications);
  const markRead = useAppStore((s) => s.markNotificationRead);
  const clearAll = useAppStore((s) => s.clearNotifications);
  const unread = notifications.filter((n) => !n.read).length;

  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
      <div className="h-full px-4 md:px-6 flex items-center gap-3">
        <div className="relative flex-1 max-w-xl">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="search"
            placeholder="Search products, gaps, ideas…"
            className="w-full pl-10 pr-16 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 glow-focus transition"
          />
          <kbd className="hidden md:inline-flex absolute right-2.5 top-1/2 -translate-y-1/2 items-center gap-1 px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-medium text-slate-500 shadow-xs">
            <Command className="w-3 h-3" />K
          </kbd>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="relative">
            <button
              onClick={() => setOpen((v) => !v)}
              className="w-10 h-10 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-600 relative transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unread > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center shadow-brand ring-2 ring-white"
                >
                  {unread > 9 ? "9+" : unread}
                </motion.span>
              )}
            </button>
            <AnimatePresence>
              {open && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setOpen(false)}
                    aria-hidden
                  />
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 mt-2 w-80 max-h-[60vh] overflow-y-auto glass-strong p-2 z-40"
                  >
                    <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100">
                      <h4 className="text-sm font-semibold text-slate-900">Notifications</h4>
                      <button
                        onClick={clearAll}
                        className="text-xs text-slate-500 hover:text-brand-600 transition-colors font-medium"
                      >
                        Clear all
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="px-3 py-8 text-center text-sm text-slate-400">
                        You're all caught up. 🎉
                      </p>
                    ) : (
                      <ul className="space-y-0.5 py-1">
                        {notifications.map((n) => (
                          <li
                            key={n.id}
                            onClick={() => markRead(n.id)}
                            className={cn(
                              "p-3 rounded-lg cursor-pointer transition-colors",
                              n.read
                                ? "hover:bg-slate-50"
                                : "bg-brand-50/70 hover:bg-brand-50",
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-medium text-slate-900">
                                {n.title}
                              </p>
                              {!n.read && (
                                <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          <div className="w-px h-6 bg-slate-200 mx-1" />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
