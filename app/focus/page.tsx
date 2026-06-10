"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { lastNDays, shortDay, today } from "@/lib/date";
import { PageHeader } from "@/components/page-header";
import { GlassCard, Input, Toggle, Badge } from "@/components/ui/primitives";
import { StatCard } from "@/components/stat-card";
import type { ReelsBucket } from "@/types";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EyeOff, Sparkles } from "lucide-react";

const BUCKETS: { value: ReelsBucket; label: string }[] = [
  { value: "0-30", label: "0–30m" },
  { value: "30-60", label: "30–60m" },
  { value: "1-2", label: "1–2h" },
  { value: "2+", label: "2h+" },
];

export default function FocusPage() {
  const { state, getDay, updateDay } = useStore();
  const td = today();
  const entry = getDay(td);
  const last14 = useMemo(() => lastNDays(14), []);

  const gamingTrend = last14.map((d) => ({
    day: shortDay(d),
    minutes: state.daily[d]?.gamingMinutes ?? 0,
  }));

  const week = lastNDays(7);
  const phoneFreeNights = week.filter((d) => state.daily[d]?.noPhoneInBed).length;
  const totalGaming = week.reduce(
    (a, d) => a + (state.daily[d]?.gamingMinutes ?? 0),
    0
  );

  return (
    <div>
      <PageHeader
        eyebrow="ATTENTION"
        title="Focus"
        description="Awareness creates control. No judgement — just signal."
      >
        <Badge tone="accent">
          <Sparkles className="h-3 w-3" /> Awareness creates control
        </Badge>
      </PageHeader>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Phone-free nights"
          value={`${phoneFreeNights}/7`}
          accent
        />
        <StatCard label="Gaming · 7d" value={`${totalGaming}m`} hint="total minutes" />
        <StatCard
          label="Reels last logged"
          value={entry.reels ?? "—"}
          hint="today"
        />
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="p-6">
          <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
            Tonight
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-line-subtle bg-bg-elevated/40 px-3 py-2.5">
              <div>
                <div className="text-sm text-ink-primary">Phone in bed</div>
                <div className="text-xs text-ink-tertiary">
                  Log honestly — pattern matters more than today.
                </div>
              </div>
              <Toggle
                checked={entry.phoneInBed}
                onChange={(v) =>
                  updateDay(td, { phoneInBed: v, noPhoneInBed: !v })
                }
              />
            </div>

            <div className="rounded-lg border border-line-subtle bg-bg-elevated/40 px-3 py-3">
              <div className="mb-2 text-sm text-ink-primary">
                TikTok / Reels time
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {BUCKETS.map((b) => (
                  <button
                    key={b.value}
                    onClick={() => updateDay(td, { reels: b.value })}
                    className={`rounded-md border px-2 py-1.5 text-xs transition ${
                      entry.reels === b.value
                        ? "border-accent/50 bg-accent/10 text-ink-primary"
                        : "border-line-subtle text-ink-tertiary hover:text-ink-primary"
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-line-subtle bg-bg-elevated/40 px-3 py-3">
              <div className="mb-2 text-sm text-ink-primary">Gaming minutes</div>
              <Input
                type="number"
                min={0}
                step={5}
                value={entry.gamingMinutes}
                onChange={(e) =>
                  updateDay(td, {
                    gamingMinutes: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
            Gaming trend · 14d
          </div>
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={gamingTrend} margin={{ top: 4, left: -28, right: 0, bottom: 0 }}>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#52525B", fontSize: 10 }}
                  interval={1}
                />
                <YAxis hide />
                <Tooltip
                  cursor={{ fill: "rgba(248,113,113,0.06)" }}
                  contentStyle={{
                    background: "#0E0E11",
                    border: "1px solid #26262F",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="minutes" radius={[3, 3, 0, 0]} fill="#F87171" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-line-subtle bg-bg-elevated/40 px-3 py-2.5 text-xs text-ink-tertiary">
            <EyeOff className="h-3.5 w-3.5 text-ink-muted" />
            We don't shame the data. Notice the pattern — then design around it.
          </div>
        </GlassCard>
      </section>
    </div>
  );
}
