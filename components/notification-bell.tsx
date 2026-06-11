"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useStore } from "@/lib/store";

type Flag = {
  agent: string;
  severity: "info" | "warn" | "danger";
  message: string;
};

const TONE: Record<Flag["severity"], string> = {
  info: "text-ink-tertiary",
  warn: "text-warn",
  danger: "text-danger",
};

const DOT_BG: Record<Flag["severity"], string> = {
  info: "bg-ink-tertiary",
  warn: "bg-warn",
  danger: "bg-danger",
};

export function NotificationBell() {
  const { state } = useStore();
  const [open, setOpen] = useState(false);
  const [flags, setFlags] = useState<Flag[] | null>(null);
  const [loading, setLoading] = useState(false);

  async function fetchFlags() {
    setLoading(true);
    try {
      const res = await fetch("/api/agents/stats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks: state.tasks }),
      });
      const data = await res.json();
      setFlags(data.flags ?? []);
    } catch {
      setFlags([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchFlags();
    const id = setInterval(fetchFlags, 5 * 60 * 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.tasks.length]);

  const count = flags?.length ?? 0;
  const worst =
    flags?.reduce<Flag["severity"]>((acc, f) => {
      if (f.severity === "danger") return "danger";
      if (f.severity === "warn" && acc !== "danger") return "warn";
      return acc;
    }, "info") ?? "info";

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-7 w-7 items-center justify-center rounded-md border border-line-subtle bg-bg-elevated/50 text-ink-secondary hover:border-ink-muted hover:text-ink-primary"
        aria-label="Notifications"
      >
        <Bell className="h-3.5 w-3.5" />
        {count > 0 && (
          <span
            className={`absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full ${DOT_BG[worst]} px-1 text-[9px] font-bold text-white`}
          >
            {count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-9 z-30 w-80 rounded-lg border border-line bg-bg-elevated shadow-xl">
          <div className="flex items-center justify-between border-b border-line-subtle px-3 py-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary">
              Agent Flags
            </div>
            <button
              onClick={fetchFlags}
              className="text-[11px] text-ink-tertiary hover:text-ink-primary"
              disabled={loading}
            >
              {loading ? "…" : "refresh"}
            </button>
          </div>
          <div className="max-h-80 overflow-auto p-2">
            {flags === null && (
              <div className="px-2 py-4 text-xs text-ink-tertiary">Loading…</div>
            )}
            {flags?.length === 0 && (
              <div className="px-2 py-4 text-xs text-ink-tertiary">All clear.</div>
            )}
            {flags?.map((f, i) => (
              <div
                key={i}
                className="flex items-start gap-2 rounded-md px-2 py-2 hover:bg-bg-hover"
              >
                <span
                  className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${DOT_BG[f.severity]}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                    {f.agent}
                  </div>
                  <div className={`text-xs ${TONE[f.severity]}`}>{f.message}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
