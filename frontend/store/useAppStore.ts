"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { Notification, ProductFilters, SavedIdea, User } from "@/types";

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AppState {
  // UI
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;

  // Auth (mock — frontend only)
  currentUser: User | null;
  isAuthenticated: () => boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (name: string, email: string, password: string) => Promise<AuthResult>;
  logout: () => void;
  loginWithProvider: (provider: "google" | "github") => Promise<AuthResult>;

  // Filters
  productFilters: ProductFilters;
  setProductFilters: (patch: Partial<ProductFilters>) => void;
  resetProductFilters: () => void;

  // Saved ideas
  savedIdeas: SavedIdea[];
  saveIdea: (idea: SavedIdea) => void;
  removeIdea: (id: string) => void;
  isIdeaSaved: (id: string) => boolean;

  // Notifications
  notifications: Notification[];
  pushNotification: (n: Omit<Notification, "id" | "read" | "created_at">) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  unreadCount: () => number;
}

const defaultFilters: ProductFilters = {
  category: undefined,
  search: "",
  min_upvotes: 0,
  sentiment: undefined,
};

/** Simulate network latency so the UI shows its loading states. */
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function nameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "user";
  return local
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // ---------------- UI ----------------
      sidebarCollapsed: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),

      // ---------------- Auth ----------------
      currentUser: null,
      isAuthenticated: () => get().currentUser !== null,

      login: async (email, password) => {
        await wait(700);
        const trimmed = email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
          return { ok: false, error: "Please enter a valid email address." };
        }
        if (password.length < 6) {
          return { ok: false, error: "Password must be at least 6 characters." };
        }
        const user: User = {
          id: crypto.randomUUID(),
          email: trimmed,
          name: nameFromEmail(trimmed),
          created_at: new Date().toISOString(),
        };
        set({ currentUser: user });
        return { ok: true };
      },

      signup: async (name, email, password) => {
        await wait(800);
        const trimmedName = name.trim();
        const trimmedEmail = email.trim().toLowerCase();
        if (trimmedName.length < 2) {
          return { ok: false, error: "Please enter your name." };
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
          return { ok: false, error: "Please enter a valid email address." };
        }
        if (password.length < 6) {
          return { ok: false, error: "Password must be at least 6 characters." };
        }
        const user: User = {
          id: crypto.randomUUID(),
          email: trimmedEmail,
          name: trimmedName,
          created_at: new Date().toISOString(),
        };
        set({ currentUser: user });
        return { ok: true };
      },

      loginWithProvider: async (provider) => {
        await wait(600);
        const user: User = {
          id: crypto.randomUUID(),
          email: `demo@${provider}.com`,
          name: provider === "google" ? "Google Demo" : "GitHub Demo",
          created_at: new Date().toISOString(),
        };
        set({ currentUser: user });
        return { ok: true };
      },

      logout: () => set({ currentUser: null }),

      // ---------------- Filters ----------------
      productFilters: { ...defaultFilters },
      setProductFilters: (patch) =>
        set((s) => ({ productFilters: { ...s.productFilters, ...patch } })),
      resetProductFilters: () => set({ productFilters: { ...defaultFilters } }),

      // ---------------- Saved ideas ----------------
      savedIdeas: [],
      saveIdea: (idea) =>
        set((s) =>
          s.savedIdeas.some((i) => i.id === idea.id)
            ? s
            : { savedIdeas: [idea, ...s.savedIdeas] },
        ),
      removeIdea: (id) =>
        set((s) => ({ savedIdeas: s.savedIdeas.filter((i) => i.id !== id) })),
      isIdeaSaved: (id) => get().savedIdeas.some((i) => i.id === id),

      // ---------------- Notifications ----------------
      notifications: [],
      pushNotification: (n) =>
        set((s) => ({
          notifications: [
            {
              id: crypto.randomUUID(),
              read: false,
              created_at: new Date().toISOString(),
              ...n,
            },
            ...s.notifications,
          ].slice(0, 50),
        })),
      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n,
          ),
        })),
      clearNotifications: () => set({ notifications: [] }),
      unreadCount: () => get().notifications.filter((n) => !n.read).length,
    }),
    {
      name: "gapfinder-store",
      partialize: (s) => ({
        sidebarCollapsed: s.sidebarCollapsed,
        savedIdeas: s.savedIdeas,
        notifications: s.notifications,
        currentUser: s.currentUser,
      }),
    },
  ),
);
