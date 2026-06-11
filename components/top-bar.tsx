"use client";

import { Command, Flame, Zap } from "lucide-react";
import { useCommandPalette } from "./command-palette";
import { useStore, useStreak } from "@/lib/store";
import { levelFromXP } from "@/types";
import { format } from "date-fns";
import { NotificationBell } from "./notification-bell";
import { ProfileMenu } from "./profile-menu";

export function TopBar() {
  const { open } = useCommandPalette();
  const { state } = useStore();
  const streak = useStreak();
  const lvl = levelFromXP(state.xp);
  const pct = Math.round((lvl.current / lvl.needed) * 100);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line-subtle bg-bg-base/80 px-4 backdrop-blur-xl sm:px-8 lg:px-12">
      <div className="flex items-center gap-3">
        <span className="lg:hidden grid h-7 w-7 place-items-center rounded-md bg-gradient-to-br from-accent to-accent-glow text-[11px] font-bold text-white">
          F
        </span>
        <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-tertiary">
          {format(new Date(), "EEE · MMM d")}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* XP + level */}
        <div className="hidden items-center gap-2 rounded-md border border-line-subtle bg-bg-elevated/50 px-2.5 py-1 sm:flex">
          <Zap className="h-3 w-3 text-accent" />
          <span className="font-mono text-[11px] text-ink-secondary">
            Lv {lvl.level}
          </span>
          <div className="relative h-1.5 w-16 overflow-hidden rounded-full bg-bg-base">
            <div
              className="h-full bg-gradient-to-r from-accent to-accent-glow"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="font-mono text-[10px] text-ink-muted">
            {lvl.current}/{lvl.needed}
          </span>
        </div>

        {/* Streak */}
        <div className="hidden items-center gap-1.5 rounded-md border border-line-subtle bg-bg-elevated/50 px-2.5 py-1 sm:flex">
          <Flame className="h-3 w-3 text-warn" />
          <span className="font-mono text-[11px] text-ink-secondary">
            {streak}
            <span className="ml-1 text-ink-muted">day</span>
          </span>
        </div>

        <button
          onClick={open}
          className="flex items-center gap-1.5 rounded-md border border-line-subtle bg-bg-elevated/50 px-2.5 py-1 text-xs text-ink-secondary hover:border-ink-muted hover:text-ink-primary"
        >
          <Command className="h-3 w-3" />
          <kbd className="font-mono text-[10px] text-ink-muted">⌘K</kbd>
        </button>

        <NotificationBell />
        <ProfileMenu />
      </div>
    </header>
  );
}
