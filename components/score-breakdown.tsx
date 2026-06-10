"use client";

import { motion } from "framer-motion";
import {
  Check,
  Minus,
  Moon,
  Dumbbell,
  Droplet,
  GraduationCap,
  Briefcase,
  Rocket,
  ShieldCheck,
} from "lucide-react";
import type { ScoreBreakdown } from "@/lib/scoring";
import { cn } from "@/lib/utils";

const items: {
  key: keyof Omit<ScoreBreakdown, "total" | "max" | "label" | "percent">;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  weight: number;
}[] = [
  { key: "sleep", label: "Sleep before target", icon: Moon, weight: 1 },
  { key: "workout", label: "Workout completed", icon: Dumbbell, weight: 1 },
  { key: "hydration", label: "Hydration", icon: Droplet, weight: 1 },
  { key: "school", label: "School task", icon: GraduationCap, weight: 1 },
  { key: "work", label: "Work task", icon: Briefcase, weight: 1 },
  { key: "startup", label: "Startup moved forward", icon: Rocket, weight: 2 },
  { key: "discipline", label: "No phone in bed", icon: ShieldCheck, weight: 1 },
];

export function ScoreBreakdownList({ score }: { score: ScoreBreakdown }) {
  return (
    <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
      {items.map((item, i) => {
        const value = score[item.key];
        const earned = value > 0;
        const Icon = item.icon;
        return (
          <motion.li
            key={item.key}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
            className={cn(
              "flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm",
              earned
                ? "border-accent/20 bg-accent/[0.04]"
                : "border-line-subtle bg-bg-elevated/40"
            )}
          >
            <div className="flex items-center gap-2.5">
              <Icon
                className={cn(
                  "h-3.5 w-3.5",
                  earned ? "text-accent" : "text-ink-muted"
                )}
              />
              <span
                className={earned ? "text-ink-primary" : "text-ink-tertiary"}
              >
                {item.label}
              </span>
            </div>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-ink-muted">
                {value}/{item.weight}
              </span>
              {earned ? (
                <Check className="h-3.5 w-3.5 text-success" />
              ) : (
                <Minus className="h-3.5 w-3.5 text-ink-muted" />
              )}
            </span>
          </motion.li>
        );
      })}
    </ul>
  );
}
