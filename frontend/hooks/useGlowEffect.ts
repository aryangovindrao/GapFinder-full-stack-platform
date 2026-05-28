"use client";

import { MouseEvent, useCallback, useRef } from "react";

/**
 * Tracks cursor position over an element and writes it to CSS custom
 * properties `--x` and `--y`. Pair with a `.glow-card` class whose `::before`
 * pseudo-element renders `radial-gradient(circle at var(--x) var(--y), ...)`.
 */
export function useGlowEffect<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);

  const onMouseMove = useCallback((e: MouseEvent<T>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--x", `${x}px`);
    el.style.setProperty("--y", `${y}px`);
  }, []);

  return { ref, onMouseMove };
}
