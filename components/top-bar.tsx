"use client";

import { Command, Flame } from "lucide-react";
import { useCommandPalette } from "./command-palette";
import { useStore } from "@/lib/store";
import { today, lastNDays } from "@/lib/date";
import { scoreDay } from "@/lib/scoring";
import { format } from "date-fns";

export function TopBar() {
  const { open } = useCommandPalette();
  const { getDay, state } = useStore();
  const streak = computeStreak(state.daily, getDay);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line-subtle bg-bg-base/80 px-4 backdrop-blur-xl sm:px-8 lg:px-12">
      <div className="flex items-center gap-3">
        <span className="lg:hidden grid h-7 w-7 place-items-center rounded-md bg-gradient-to-br from-accent to-accent-glow text-[11px] font-bold text-white">
          F
        </span>
        <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-tertiary">
          {format(new Date(), "EEEE · MMM d, yyyy")}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-1.5 rounded-md border border-line-subtle bg-bg-elevated/50 px-2.5 py-1 sm:flex">
          <Flame className="h-3 w-3 text-warn" />
          <span className="font-mono text-[11px] text-ink-secondary">
            {streak}
            <span className="ml-1 text-ink-muted">day streak</span>
          </span>
        </div>
        <button
          onClick={open}
          className="flex items-center gap-1.5 rounded-md border border-line-subtle bg-bg-elevated/50 px-2.5 py-1 text-xs text-ink-secondary hover:border-ink-muted hover:text-ink-primary"
        >
          <Command className="h-3 w-3" />
          <kbd className="font-mono text-[10px] text-ink-muted">⌘K</kbd>
        </button>
      </div>
    </header>
  );
}

function computeStreak(
  daily: Record<string, any>,
  getDay: (d: string) => any
): number {
  let streak = 0;
  const days = lastNDays(60).reverse();
  for (const d of days) {
    const s = scoreDay(daily[d] ?? getDay(d));
    if (s.total >= 4) streak++;
    else break;
  }
  return streak;
}
