"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BookmarkX, Calendar, Inbox } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

import { useGlowEffect } from "@/hooks/useGlowEffect";
import { useAppStore } from "@/store/useAppStore";

export function SavedIdeasList() {
  const savedIdeas = useAppStore((s) => s.savedIdeas);
  const removeIdea = useAppStore((s) => s.removeIdea);

  if (savedIdeas.length === 0) {
    return (
      <div className="glass p-10 text-center">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-brand-50 ring-1 ring-brand-100 flex items-center justify-center mb-3">
          <Inbox className="w-6 h-6 text-brand-500" />
        </div>
        <p className="text-sm text-slate-600">
          Your saved ideas will appear here.
        </p>
        <p className="text-xs text-slate-400 mt-1">
          Generate one above and hit save.
        </p>
      </div>
    );
  }

  return (
    <motion.ul
      initial="hidden"
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
      className="grid grid-cols-1 md:grid-cols-2 gap-4"
    >
      <AnimatePresence mode="popLayout">
        {savedIdeas.map((idea) => (
          <SavedIdeaCard key={idea.id} idea={idea} onRemove={removeIdea} />
        ))}
      </AnimatePresence>
    </motion.ul>
  );
}

function SavedIdeaCard({
  idea,
  onRemove,
}: {
  idea: { id: string; title: string; body: string; created_at: string };
  onRemove: (id: string) => void;
}) {
  const { ref, onMouseMove } = useGlowEffect<HTMLLIElement>();
  return (
    <motion.li
      ref={ref}
      onMouseMove={onMouseMove}
      layout
      variants={{
        hidden: { opacity: 0, y: 12 },
        visible: { opacity: 1, y: 0 },
      }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3 }}
      className="glass glow-card p-5 flex flex-col hover:shadow-md transition-shadow"
    >
      <header className="flex items-start justify-between gap-3 mb-2">
        <h4 className="font-semibold text-slate-900 text-sm leading-snug flex-1 line-clamp-2">
          {idea.title}
        </h4>
        <button
          onClick={() => onRemove(idea.id)}
          className="text-slate-400 hover:text-rose-500 transition-colors"
          aria-label="Remove saved idea"
        >
          <BookmarkX className="w-4 h-4" />
        </button>
      </header>
      <p className="text-xs text-slate-600 line-clamp-6 whitespace-pre-wrap flex-1 leading-relaxed">
        {idea.body}
      </p>
      <footer className="flex items-center gap-1.5 mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
        <Calendar className="w-3 h-3" />
        {formatDistanceToNow(new Date(idea.created_at), { addSuffix: true })}
      </footer>
    </motion.li>
  );
}
