"use client";

import { motion } from "framer-motion";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useState } from "react";

import { IdeaGenerator } from "@/components/IdeaGenerator";
import { SavedIdeasList } from "@/components/SavedIdeasList";
import { useAppStore } from "@/store/useAppStore";

export default function IdeasPage() {
  const saveIdea = useAppStore((s) => s.saveIdea);
  const [lastGenerated, setLastGenerated] = useState<{
    text: string;
    prompt: string;
  } | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const handleSave = () => {
    if (!lastGenerated) return;
    saveIdea({
      id: crypto.randomUUID(),
      title: lastGenerated.prompt.slice(0, 80),
      body: lastGenerated.text,
      prompt: lastGenerated.prompt,
      created_at: new Date().toISOString(),
    });
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <header className="mb-8">
        <span className="eyebrow mb-3">AI Generator</span>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tightest">
          <span className="gradient-text">Build this instead</span>
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          Describe a pain point and Llama 3 will sketch a startup around it.
        </p>
      </header>

      <IdeaGenerator
        onComplete={(text, prompt) => setLastGenerated({ text, prompt })}
      />

      {lastGenerated?.text && (
        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={handleSave}
          disabled={justSaved}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-sm font-semibold transition-colors ring-1 ring-emerald-200"
        >
          {justSaved ? (
            <>
              <BookmarkCheck className="w-4 h-4" />
              Saved!
            </>
          ) : (
            <>
              <Bookmark className="w-4 h-4" />
              Save idea
            </>
          )}
        </motion.button>
      )}

      <section className="mt-12">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
              Saved ideas
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Your personal opportunity portfolio (persisted locally).
            </p>
          </div>
        </div>
        <SavedIdeasList />
      </section>
    </motion.div>
  );
}
