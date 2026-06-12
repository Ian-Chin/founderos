"use client";

import { Command, Users } from "lucide-react";
import Link from "next/link";
import { useCommandPalette } from "./command-palette";
import { format } from "date-fns";
import { NotificationBell } from "./notification-bell";
import { ProfileMenu } from "./profile-menu";

export function TopBar() {
  const { open } = useCommandPalette();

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
        <button
          onClick={open}
          className="flex items-center gap-1.5 rounded-md border border-line-subtle bg-bg-elevated/50 px-2.5 py-1 text-xs text-ink-secondary hover:border-ink-muted hover:text-ink-primary"
        >
          <Command className="h-3 w-3" />
          <kbd className="font-mono text-[10px] text-ink-muted">⌘K</kbd>
        </button>

        <Link
          href="/friends"
          aria-label="Friends"
          title="Friends"
          className="grid h-8 w-8 place-items-center rounded-md border border-line-subtle bg-bg-elevated/50 text-ink-secondary hover:border-ink-muted hover:text-ink-primary"
        >
          <Users className="h-4 w-4" />
        </Link>

        <NotificationBell />
        <ProfileMenu />
      </div>
    </header>
  );
}
