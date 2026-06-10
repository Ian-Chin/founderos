"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: string | number;
  hint?: string;
  trend?: { delta: number; suffix?: string };
  className?: string;
  accent?: boolean;
}

export function StatCard({ label, value, hint, trend, className, accent }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "rounded-xl border border-line-subtle bg-bg-surface/60 p-4 backdrop-blur",
        accent && "border-accent/20 bg-accent/[0.03]",
        className
      )}
    >
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary">
        {label}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <div className="text-2xl font-semibold tracking-tight text-ink-primary">
          {value}
        </div>
        {trend && (
          <span
            className={cn(
              "font-mono text-[11px]",
              trend.delta >= 0 ? "text-success" : "text-danger"
            )}
          >
            {trend.delta >= 0 ? "+" : ""}
            {trend.delta}
            {trend.suffix ?? ""}
          </span>
        )}
      </div>
      {hint && <div className="mt-1 text-xs text-ink-tertiary">{hint}</div>}
    </motion.div>
  );
}
