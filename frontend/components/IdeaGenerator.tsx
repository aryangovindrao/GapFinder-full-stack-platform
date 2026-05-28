"use client";

import { motion } from "framer-motion";
import { Loader2, Sparkles, Square } from "lucide-react";
import { useState } from "react";

import { useStreamedIdea } from "@/hooks/useStreamedIdea";
import { cn } from "@/lib/utils";

interface IdeaGeneratorProps {
  onComplete?: (text: string, prompt: string) => void;
}

export function IdeaGenerator({ onComplete }: IdeaGeneratorProps) {
  const [prompt, setPrompt] = useState("");
  const [focused, setFocused] = useState(false);
  const { text, isStreaming, error, start, stop, reset } = useStreamedIdea();

  const submit = async () => {
    if (!prompt.trim()) return;
    reset();
    await start({ prompt: prompt.trim() });
    if (text) onComplete?.(text, prompt.trim());
  };

  return (
    <div className="space-y-5">
      <div
        className={cn(
          "relative rounded-2xl bg-white ring-1 transition-all",
          focused
            ? "ring-brand-500/60 shadow-brand"
            : "ring-slate-200 shadow-sm",
        )}
      >
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          rows={3}
          placeholder="Describe a product category or pain point…"
          className="w-full bg-transparent px-5 py-4 pr-36 text-sm text-slate-900 placeholder:text-slate-400 resize-none focus:outline-none"
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              void submit();
            }
          }}
        />
        <div className="absolute right-3 bottom-3 flex items-center gap-2">
          {isStreaming && (
            <button
              onClick={stop}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-medium transition-colors"
            >
              <Square className="w-3 h-3 fill-current" />
              Stop
            </button>
          )}
          <button
            onClick={submit}
            disabled={!prompt.trim() || isStreaming}
            className="btn-primary px-4 py-2"
          >
            {isStreaming ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Generate
          </button>
        </div>
      </div>

      {/* Tip row */}
      <p className="text-xs text-slate-500 -mt-2 px-1">
        💡 Tip — press{" "}
        <kbd className="px-1.5 py-0.5 rounded bg-slate-100 ring-1 ring-slate-200 text-[10px] font-semibold text-slate-700">
          ⌘ + Enter
        </kbd>{" "}
        to submit.
      </p>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-lg bg-rose-50 ring-1 ring-rose-200 text-sm text-rose-700"
        >
          {error}
        </motion.div>
      )}

      {(text || isStreaming) && (
        <motion.article
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="glass p-6 space-y-3"
        >
          <header className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 inline-flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-brand-50 ring-1 ring-brand-100">
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              </span>
              Generated idea
              {isStreaming && (
                <span className="ml-2 text-xs text-slate-500 inline-flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
                  streaming…
                </span>
              )}
            </h3>
          </header>
          <div className="prose-idea text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
            {text || "Waiting for tokens…"}
            {isStreaming && (
              <span className="ml-0.5 inline-block w-1.5 h-4 bg-brand-500 animate-pulse align-middle" />
            )}
          </div>
        </motion.article>
      )}
    </div>
  );
}
