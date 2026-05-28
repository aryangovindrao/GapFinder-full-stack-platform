"use client";

import { motion } from "framer-motion";
import { AlertTriangle, RefreshCcw } from "lucide-react";
import React, { Component, ReactNode } from "react";

interface ErrorState {
  hasError: boolean;
  error: Error | null;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorState> {
  state: ErrorState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error("[ErrorBoundary]", error, info);
  }

  reset = () => this.setState({ hasError: false, error: null });

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <ErrorState
          message={this.state.error?.message ?? "Something went wrong"}
          onRetry={this.reset}
        />
      );
    }
    return this.props.children;
  }
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="glass p-10 flex flex-col items-center text-center gap-4"
    >
      <motion.div
        animate={{ rotate: [0, -8, 8, -8, 0] }}
        transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 2.5 }}
        className="p-3 rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-200"
      >
        <AlertTriangle className="w-8 h-8" />
      </motion.div>
      <div>
        <h3 className="text-lg font-semibold text-slate-900">Something broke</h3>
        <p className="text-sm text-slate-500 mt-1 max-w-md">{message}</p>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="btn-primary">
          <RefreshCcw className="w-4 h-4" />
          Try again
        </button>
      )}
    </motion.div>
  );
}
