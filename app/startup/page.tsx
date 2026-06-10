"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { lastNDays, today, shortDay } from "@/lib/date";
import { PageHeader } from "@/components/page-header";
import { GlassCard, Button, Badge, EmptyState } from "@/components/ui/primitives";
import { StatCard } from "@/components/stat-card";
import type { StartupAction } from "@/types";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Rocket, Plus, Flame } from "lucide-react";
import { motion } from "framer-motion";

const ACTIONS: StartupAction[] = [
  "Feature shipped",
  "Client contacted",
  "Proposal sent",
  "Contributor managed",
  "Research completed",
  "Marketing completed",
  "Other",
];

export default function StartupPage() {
  const { state, getDay, updateDay } = useStore();
  const td = today();
  const entry = getDay(td);

  const last30 = useMemo(() => lastNDays(30), []);
  const last7 = lastNDays(7);

  const totalsToday = entry.startupActions.length;
  const totalsWeek = last7.reduce(
    (a, d) => a + (state.daily[d]?.startupActions.length ?? 0),
    0
  );
  const totalsMonth = last30.reduce(
    (a, d) => a + (state.daily[d]?.startupActions.length ?? 0),
    0
  );

  const streak = computeStreak(state.daily);

  const trend = last30.map((d) => ({
    day: shortDay(d),
    date: d,
    actions: state.daily[d]?.startupActions.length ?? 0,
  }));

  function toggleAction(a: StartupAction) {
    const exists = entry.startupActions.includes(a);
    updateDay(td, {
      startupActions: exists
        ? entry.startupActions.filter((x) => x !== a)
        : [...entry.startupActions, a],
    });
  }

  return (
    <div>
      <PageHeader
        eyebrow={state.settings.startupName.toUpperCase()}
        title="Startup"
        description="One thing per day moves the needle. Log what you actually shipped."
      >
        <Badge tone="accent">
          <Flame className="h-3 w-3" /> {streak} day streak
        </Badge>
      </PageHeader>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <StatCard label="Today" value={totalsToday} hint="actions logged" accent />
        <StatCard label="This week" value={totalsWeek} hint="last 7 days" />
        <StatCard label="This month" value={totalsMonth} hint="last 30 days" />
      </div>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <GlassCard className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
                Log today's action
              </div>
              <h2 className="mt-1 text-lg font-medium tracking-tight">
                What moved {state.settings.startupName} forward?
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ACTIONS.map((a) => {
              const active = entry.startupActions.includes(a);
              return (
                <motion.button
                  key={a}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleAction(a)}
                  className={`flex items-center justify-between rounded-lg border px-3 py-3 text-left text-sm transition ${
                    active
                      ? "border-accent/50 bg-accent/10 text-ink-primary"
                      : "border-line-subtle bg-bg-elevated/40 text-ink-tertiary hover:border-line hover:text-ink-primary"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Rocket
                      className={`h-3.5 w-3.5 ${
                        active ? "text-accent" : "text-ink-muted"
                      }`}
                    />
                    {a}
                  </span>
                  <Plus
                    className={`h-3.5 w-3.5 transition ${
                      active ? "rotate-45 text-accent" : "text-ink-muted"
                    }`}
                  />
                </motion.button>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="mb-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
              30-day activity
            </div>
            <h2 className="mt-1 text-lg font-medium tracking-tight">
              Actions per day
            </h2>
          </div>
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={trend} margin={{ top: 6, right: 0, left: -28, bottom: 0 }}>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#52525B", fontSize: 10 }}
                  interval={3}
                />
                <YAxis hide />
                <Tooltip
                  cursor={{ fill: "rgba(167,139,250,0.08)" }}
                  contentStyle={{
                    background: "#0E0E11",
                    border: "1px solid #26262F",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "#A1A1AA" }}
                  itemStyle={{ color: "#F4F4F5" }}
                />
                <Bar dataKey="actions" radius={[3, 3, 0, 0]} fill="#A78BFA" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </section>

      <section className="mt-6">
        <GlassCard className="p-6">
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
            Recent log
          </div>
          {(() => {
            const rows = last7
              .map((d) => ({ d, actions: state.daily[d]?.startupActions ?? [] }))
              .filter((r) => r.actions.length > 0)
              .reverse();
            if (rows.length === 0) {
              return (
                <EmptyState
                  icon={<Rocket className="h-6 w-6" />}
                  title="Nothing shipped yet this week"
                  hint="Log one small action above to keep momentum."
                />
              );
            }
            return (
              <ul className="divide-y divide-line-subtle">
                {rows.map(({ d, actions }) => (
                  <li
                    key={d}
                    className="flex items-start justify-between gap-4 py-3"
                  >
                    <div className="font-mono text-[11px] uppercase tracking-wider text-ink-tertiary">
                      {shortDay(d)} · {d.slice(5)}
                    </div>
                    <div className="flex flex-1 flex-wrap justify-end gap-1.5">
                      {actions.map((a) => (
                        <Badge key={a} tone="accent">
                          {a}
                        </Badge>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            );
          })()}
        </GlassCard>
      </section>
    </div>
  );
}

function computeStreak(daily: Record<string, any>) {
  let streak = 0;
  const days = lastNDays(60).reverse();
  for (const d of days) {
    if ((daily[d]?.startupActions?.length ?? 0) > 0) streak++;
    else break;
  }
  return streak;
}
