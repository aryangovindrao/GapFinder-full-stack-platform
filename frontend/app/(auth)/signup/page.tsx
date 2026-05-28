"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Github,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

import { AuthShowcase } from "@/components/AuthShowcase";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

interface PwStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  cls: string;
}

function passwordStrength(pw: string): PwStrength {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  const map: Record<number, PwStrength> = {
    0: { score: 0, label: "Too short", cls: "bg-rose-500" },
    1: { score: 1, label: "Weak", cls: "bg-rose-400" },
    2: { score: 2, label: "Fair", cls: "bg-amber-500" },
    3: { score: 3, label: "Strong", cls: "bg-indigo-500" },
    4: { score: 4, label: "Excellent", cls: "bg-emerald-500" },
  };
  return map[s];
}

export default function SignupPage() {
  const router = useRouter();
  const signup = useAppStore((s) => s.signup);
  const loginWithProvider = useAppStore((s) => s.loginWithProvider);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [providerLoading, setProviderLoading] = useState<"google" | "github" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const strength = useMemo(() => passwordStrength(password), [password]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!agreed) {
      setError("Please accept the terms to continue.");
      return;
    }
    setLoading(true);
    const result = await signup(name, email, password);
    setLoading(false);
    if (result.ok) {
      router.push("/");
    } else {
      setError(result.error ?? "Signup failed");
    }
  };

  const handleProvider = async (provider: "google" | "github") => {
    setError(null);
    setProviderLoading(provider);
    const result = await loginWithProvider(provider);
    setProviderLoading(null);
    if (result.ok) router.push("/");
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
              Create your account
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Start finding market gaps in minutes — free forever.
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
              or sign up with email
            </span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field
              icon={<UserIcon className="w-4 h-4" />}
              label="Full name"
              type="text"
              autoComplete="name"
              placeholder="Ada Lovelace"
              value={name}
              onChange={setName}
              required
            />
            <Field
              icon={<Mail className="w-4 h-4" />}
              label="Work email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={setEmail}
              required
            />
            <div>
              <Field
                icon={<Lock className="w-4 h-4" />}
                label="Password"
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Min 6 characters"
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
              />
              {password.length > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 flex gap-1">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className={cn(
                          "h-1.5 flex-1 rounded-full transition-colors",
                          i < strength.score ? strength.cls : "bg-slate-200",
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-slate-600 font-semibold w-20 text-right">
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            <label className="flex items-start gap-2 text-sm text-slate-600 select-none cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 bg-white text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
              />
              <span>
                I agree to the{" "}
                <Link href="#" className="text-brand-600 hover:text-brand-700 font-semibold">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="#" className="text-brand-600 hover:text-brand-700 font-semibold">
                  Privacy Policy
                </Link>
                .
              </span>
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
                  Create account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <ul className="mt-6 space-y-1.5 text-xs text-slate-500">
            {[
              "No credit card required",
              "Save unlimited ideas",
              "Background analysis runs every 6 hours",
            ].map((p) => (
              <li key={p} className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                {p}
              </li>
            ))}
          </ul>

          <p className="text-sm text-slate-600 mt-8 text-center">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-brand-600 hover:text-brand-700 font-semibold transition-colors"
            >
              Sign in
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
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-slate-700 block mb-1.5">{label}</label>
      <div className="relative flex items-center rounded-xl bg-white ring-1 ring-slate-200 focus-within:ring-brand-500/60 focus-within:shadow-brand transition-shadow">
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
