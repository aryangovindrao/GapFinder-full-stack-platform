"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { ReactNode } from "react";

import { useGlowEffect } from "@/hooks/useGlowEffect";
import { cn } from "@/lib/utils";

interface GlowCardProps extends Omit<HTMLMotionProps<"div">, "ref" | "onMouseMove"> {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  index?: number;
}

export function GlowCard({
  children,
  className,
  hover = true,
  index = 0,
  ...rest
}: GlowCardProps) {
  const { ref, onMouseMove } = useGlowEffect<HTMLDivElement>();

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut", delay: index * 0.08 }}
      whileHover={hover ? { y: -3 } : undefined}
      {...rest}
      className={cn(
        "glass glow-card p-5 hover:shadow-md hover:ring-slate-300/70",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}
