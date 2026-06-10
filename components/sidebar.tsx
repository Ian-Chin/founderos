"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Rocket,
  Briefcase,
  GraduationCap,
  HeartPulse,
  EyeOff,
  CalendarCheck,
  BarChart3,
  NotebookPen,
  Command as CmdIcon,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCommandPalette } from "./command-palette";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, hint: "G D" },
  { href: "/startup", label: "Startup", icon: Rocket, hint: "G S" },
  { href: "/work", label: "Work", icon: Briefcase, hint: "G W" },
  { href: "/school", label: "School", icon: GraduationCap, hint: "G C" },
  { href: "/health", label: "Health", icon: HeartPulse, hint: "G H" },
  { href: "/focus", label: "Focus", icon: EyeOff, hint: "G F" },
  { href: "/checkin", label: "Check-in", icon: NotebookPen, hint: "G I" },
  { href: "/review", label: "Weekly Review", icon: CalendarCheck, hint: "G R" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, hint: "G A" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { open } = useCommandPalette();

  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col gap-1 border-r border-line-subtle bg-bg-surface/40 px-4 py-6">
      <div className="mb-6 flex items-center gap-2 px-2">
        <div className="grid h-7 w-7 place-items-center rounded-md bg-gradient-to-br from-accent to-accent-glow text-[11px] font-bold text-white">
          F
        </div>
        <div>
          <div className="text-sm font-medium tracking-tight text-ink-primary">
            FounderOS
          </div>
          <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-tertiary">
            v0.1 · personal
          </div>
        </div>
      </div>

      <button
        onClick={open}
        className="mb-4 flex items-center justify-between rounded-lg border border-line bg-bg-elevated/60 px-3 py-2 text-sm text-ink-tertiary transition hover:border-ink-muted hover:text-ink-secondary"
      >
        <span className="flex items-center gap-2">
          <CmdIcon className="h-3.5 w-3.5" />
          Quick action
        </span>
        <kbd className="rounded border border-line-subtle bg-bg-base px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
          ⌘K
        </kbd>
      </button>

      <nav className="flex flex-col gap-0.5">
        {NAV.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center justify-between rounded-lg px-3 py-2 text-sm transition",
                active
                  ? "bg-bg-elevated text-ink-primary"
                  : "text-ink-tertiary hover:bg-bg-hover/60 hover:text-ink-primary"
              )}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={cn(
                    "h-3.5 w-3.5",
                    active ? "text-accent" : "text-ink-muted"
                  )}
                />
                {item.label}
              </span>
              <span className="font-mono text-[9px] text-ink-muted opacity-0 group-hover:opacity-100">
                {item.hint}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-4">
        <Link
          href="/checkin"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-ink-tertiary hover:text-ink-primary"
        >
          <Settings className="h-3.5 w-3.5" />
          Daily check-in
        </Link>
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 lg:hidden border-t border-line-subtle bg-bg-surface/90 backdrop-blur-xl">
      <div className="grid grid-cols-5">
        {[NAV[0], NAV[1], NAV[3], NAV[4], NAV[8]].map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-3 text-[10px]",
                active ? "text-accent" : "text-ink-tertiary"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
