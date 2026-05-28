import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand orange — Gaphunt-inspired
        brand: {
          50: "#fff7f2",
          100: "#ffecdf",
          200: "#ffd0b5",
          300: "#ffae84",
          400: "#ff8c61",
          500: "#ff6b35", // primary
          600: "#ed5125",
          700: "#c43f1c",
          800: "#9a341a",
          900: "#7a2d18",
        },
        // Re-mapped accent palette so existing class names auto-adopt new theme
        accent: {
          violet: "#ff6b35", // → brand primary (orange)
          cyan: "#6366f1",   // → indigo (secondary accent for charts/highlights)
          emerald: "#10b981",
          amber: "#f59e0b",
          rose: "#f43f5e",
          indigo: "#6366f1",
          pink: "#ec4899",
        },
        canvas: "#fafafa",
        ink: {
          DEFAULT: "#0f172a",
          900: "#0f172a",
          700: "#334155",
          600: "#475569",
          500: "#64748b",
          400: "#94a3b8",
          300: "#cbd5e1",
        },
        // Legacy base.* kept so existing `bg-base-900` etc. resolve to light values
        base: {
          950: "#ffffff",
          900: "#ffffff",
          800: "#f8fafc",
          700: "#f1f5f9",
          600: "#e2e8f0",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
      backgroundImage: {
        "brand-gradient":
          "linear-gradient(135deg, #ff6b35 0%, #ed5125 100%)",
        "brand-soft":
          "linear-gradient(135deg, rgba(255,107,53,0.10) 0%, rgba(99,102,241,0.06) 100%)",
        "mesh-warm":
          "radial-gradient(at 20% 20%, rgba(255,107,53,0.20) 0px, transparent 50%),radial-gradient(at 80% 30%, rgba(99,102,241,0.12) 0px, transparent 50%),radial-gradient(at 50% 80%, rgba(245,158,11,0.10) 0px, transparent 50%)",
        "grid-faint":
          "linear-gradient(rgba(15,23,42,0.05) 1px, transparent 1px),linear-gradient(90deg, rgba(15,23,42,0.05) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid-32": "32px 32px",
      },
      boxShadow: {
        xs: "0 1px 2px rgba(15,23,42,0.04)",
        sm: "0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)",
        md: "0 4px 12px -2px rgba(15,23,42,0.08), 0 2px 4px -2px rgba(15,23,42,0.04)",
        lg: "0 20px 40px -12px rgba(15,23,42,0.18)",
        xl: "0 32px 64px -16px rgba(15,23,42,0.22)",
        brand: "0 8px 24px -8px rgba(255,107,53,0.45)",
        "brand-lg": "0 14px 36px -10px rgba(255,107,53,0.55)",
        // Aliases keeping old class names working
        glow: "0 8px 24px -8px rgba(255,107,53,0.45)",
        "glow-cyan": "0 8px 24px -8px rgba(99,102,241,0.40)",
        "glow-emerald": "0 8px 24px -8px rgba(16,185,129,0.40)",
        soft: "0 1px 3px rgba(15,23,42,0.06), 0 8px 24px -10px rgba(15,23,42,0.12)",
        ring: "0 0 0 1px rgba(15,23,42,0.06)",
      },
      animation: {
        "float-slow": "float 14s ease-in-out infinite",
        "float-medium": "float 9s ease-in-out infinite",
        "float-fast": "float 6s ease-in-out infinite",
        "drift-1": "drift-1 22s ease-in-out infinite alternate",
        "drift-2": "drift-2 28s ease-in-out infinite alternate",
        shimmer: "shimmer 2.2s linear infinite",
        "gradient-x": "gradient-x 8s linear infinite",
        "pulse-glow": "pulse-glow 2.5s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(20px,-30px) scale(1.05)" },
        },
        "drift-1": {
          "0%": { transform: "translate(0,0) scale(1)" },
          "100%": { transform: "translate(80px,60px) scale(1.12)" },
        },
        "drift-2": {
          "0%": { transform: "translate(0,0) scale(1)" },
          "100%": { transform: "translate(-60px,-40px) scale(1.08)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "gradient-x": {
          "0%": { backgroundPosition: "0% center" },
          "100%": { backgroundPosition: "200% center" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(255,107,53,0.40)" },
          "50%": { boxShadow: "0 0 24px 8px rgba(255,107,53,0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
