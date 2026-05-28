"use client";

import { useEffect, useRef, useState } from "react";

interface CountUpOptions {
  duration?: number; // ms
  start?: number;
  decimals?: number;
  easing?: (t: number) => number;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export function useCountUp(
  target: number,
  { duration = 1400, start = 0, decimals = 0, easing = easeOutCubic }: CountUpOptions = {},
): number {
  const [value, setValue] = useState(start);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const fromRef = useRef(start);

  useEffect(() => {
    fromRef.current = value;
    startTimeRef.current = null;

    const step = (ts: number) => {
      if (startTimeRef.current === null) startTimeRef.current = ts;
      const elapsed = ts - startTimeRef.current;
      const progress = Math.min(1, elapsed / duration);
      const eased = easing(progress);
      const next = fromRef.current + (target - fromRef.current) * eased;
      setValue(Number(next.toFixed(decimals)));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration, decimals]);

  return value;
}
