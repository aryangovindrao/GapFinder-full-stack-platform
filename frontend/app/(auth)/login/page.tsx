"use client";

import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Github, Loader2, Lock, Mail, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";

import { AuthShowcase } from "@/components/AuthShowcase";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const search = useSearchParams();
  const redirect = search.get("redirect") || "/";
  const login = useAppStore((s) => s.login);
  const loginWithProvider = useAppStore((s) => s.loginWithProvider);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [providerLoading, setProviderLoading] = useState<"google" | "github" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.ok) {
      router.push(redirect);
    } else {
      setError(result.error ?? "Sign in failed");
    }
  };

  const handleProvider = async (provider: "google" | "github") => {
    setError(null);
    setProviderLoading(provider);
    const result = await loginWithProvider(provider);
    setProviderLoading(null);
    if (result.ok) router.push(redirect);
  };

  return (
    <>
      <div className="flex items-center justify-center px-6 sm:px-10 lg:px-16 py-12 min-h-screen bg-white">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <Link href="/" className="lg:hidden inline-flex items-center gap-2 mb-10">
            <div className="w-9 h-9 rounded-xl bg-brand-gradient flex items-center justify-center shadow-brand">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-slate-900 font-semibold tracking-tight text-lg">
              GapFinder
            </span>
          </Link>

          <header className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tightest">
              Welcome back
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Sign in to keep building your idea portfolio.
            </p>
          </header>

          <div className="grid grid-cols-2 gap-3">
            <ProviderButton
              label="Google"
              icon={<GoogleIcon />}
              loading={providerLoading === "google"}
              onClick={() => handleProvider("google")}
              disabled={loading || providerLoading !== null}
            />
            <ProviderButton
              label="GitHub"
              icon={<Github className="w-4 h-4" />}
              loading={providerLoading === "github"}
              onClick={() => handleProvider("github")}
              disabled={loading || providerLoading !== null}
            />
          </div>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              or sign in with email
            </span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field
              icon={<Mail className="w-4 h-4" />}
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={setEmail}
              required
            />
            <Field
              icon={<Lock className="w-4 h-4" />}
              label="Password"
              type={showPw ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={setPassword}
              required
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              hint={
                <Link
                  href="#"
                  className="text-xs text-brand-600 hover:text-brand-700 font-semibold transition-colors"
                >
                  Forgot password?
                </Link>
              }
            />

            <label className="flex items-center gap-2 text-sm text-slate-600 select-none cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 bg-white text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
              />
              Remember me for 30 days
            </label>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-rose-700 bg-rose-50 ring-1 ring-rose-200 rounded-lg px-3 py-2"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={loading || providerLoading !== null}
              className="btn-primary w-full py-3"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Sign in
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-sm text-slate-600 mt-8 text-center">
            Don't have an account?{" "}
            <Link
              href="/signup"
              className="text-brand-600 hover:text-brand-700 font-semibold transition-colors"
            >
              Create one
            </Link>
          </p>
        </motion.div>
      </div>

      <AuthShowcase />
    </>
  );
}

function ProviderButton({
  label,
  icon,
  loading,
  onClick,
  disabled,
}: {
  label: string;
  icon: React.ReactNode;
  loading?: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white hover:bg-slate-50 ring-1 ring-slate-200 hover:ring-slate-300 text-sm text-slate-700 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
      <span>{label}</span>
    </button>
  );
}

function Field({
  label,
  icon,
  type,
  value,
  onChange,
  placeholder,
  required,
  autoComplete,
  rightSlot,
  hint,
}: {
  label: string;
  icon: React.ReactNode;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
  rightSlot?: React.ReactNode;
  hint?: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-semibold text-slate-700">{label}</label>
        {hint}
      </div>
      <div
        className={cn(
          "relative flex items-center rounded-xl bg-white ring-1 ring-slate-200 focus-within:ring-brand-500/60 focus-within:shadow-brand transition-shadow",
        )}
      >
        <span className="pl-3 text-slate-400">{icon}</span>
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          className="flex-1 bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
        {rightSlot && <span className="pr-3">{rightSlot}</span>}
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden>
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.5-1.7 4.3-5.5 4.3-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.6 14.6 2.7 12 2.7 6.9 2.7 2.8 6.9 2.8 12s4.1 9.3 9.2 9.3c5.3 0 8.8-3.7 8.8-9 0-.6-.1-1.1-.2-1.5H12z"
      />
    </svg>
  );
}
