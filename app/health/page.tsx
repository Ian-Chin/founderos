"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { hoursBetween, lastNDays, shortDay, today } from "@/lib/date";
import { PageHeader } from "@/components/page-header";
import {
  GlassCard,
  Input,
  Select,
  Toggle,
  Badge,
} from "@/components/ui/primitives";
import { StatCard } from "@/components/stat-card";
import type { WorkoutType } from "@/types";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Moon, Dumbbell, Droplet } from "lucide-react";

const WORKOUTS: WorkoutType[] = [
  "None",
  "Gym",
  "Home Workout",
  "Badminton",
  "Walk",
  "Run",
  "Sports",
];

export default function HealthPage() {
  const { state, getDay, updateDay } = useStore();
  const td = today();
  const entry = getDay(td);
  const last14 = useMemo(() => lastNDays(14), []);

  function setHours(sleepTime: string, wakeTime: string) {
    const h = hoursBetween(sleepTime, wakeTime);
    updateDay(td, { sleepTime, wakeTime, hoursSlept: h });
  }

  const sleepTrend = last14.map((d) => ({
    day: shortDay(d),
    hours: state.daily[d]?.hoursSlept ?? 0,
  }));

  const workoutTrend = last14.map((d) => ({
    day: shortDay(d),
    workout: state.daily[d]?.workout && state.daily[d].workout !== "None" ? 1 : 0,
  }));

  const week = lastNDays(7);
  const avgSleep =
    week.reduce((a, d) => a + (state.daily[d]?.hoursSlept ?? 0), 0) /
    Math.max(1, week.filter((d) => state.daily[d]?.hoursSlept).length);
  const workoutsCount = week.filter(
    (d) => state.daily[d]?.workout && state.daily[d].workout !== "None"
  ).length;

  return (
    <div>
      <PageHeader
        eyebrow="HEALTH"
        title="Body & sleep"
        description="Inputs only. We don't ask how you feel — we ask what you did."
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Avg sleep · 7d"
          value={isFinite(avgSleep) ? `${avgSleep.toFixed(1)}h` : "—"}
          hint={`target ≤ ${state.settings.sleepTargetTime}`}
          accent
        />
        <StatCard label="Workouts · 7d" value={workoutsCount} hint="of 7" />
        <StatCard
          label="Hydration · 7d"
          value={week.filter((d) => state.daily[d]?.hydration).length}
          hint="days hit target"
        />
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="p-6">
          <div className="mb-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
            <Moon className="h-3 w-3" /> Sleep
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-ink-tertiary">
                Sleep time
              </label>
              <Input
                type="time"
                value={entry.sleepTime ?? ""}
                onChange={(e) => setHours(e.target.value, entry.wakeTime ?? "")}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-ink-tertiary">
                Wake time
              </label>
              <Input
                type="time"
                value={entry.wakeTime ?? ""}
                onChange={(e) => setHours(entry.sleepTime ?? "", e.target.value)}
              />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-lg border border-line-subtle bg-bg-elevated/40 px-3 py-2 text-sm">
            <span className="text-ink-tertiary">Hours slept</span>
            <span className="font-mono text-ink-primary">
              {entry.hoursSlept ?? "—"}h
            </span>
          </div>
          <div className="mt-3">
            <Toggle
              checked={entry.sleepBeforeTarget}
              onChange={(v) => updateDay(td, { sleepBeforeTarget: v })}
              label={`Slept before ${state.settings.sleepTargetTime}`}
            />
          </div>

          <div className="mt-6 h-36">
            <ResponsiveContainer>
              <AreaChart data={sleepTrend} margin={{ top: 4, left: -28, right: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="sleep-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A78BFA" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#A78BFA" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#52525B", fontSize: 10 }}
                />
                <YAxis hide domain={[0, 12]} />
                <Tooltip
                  contentStyle={{
                    background: "#0E0E11",
                    border: "1px solid #26262F",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#A78BFA"
                  strokeWidth={2}
                  fill="url(#sleep-grad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="mb-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
            <Dumbbell className="h-3 w-3" /> Workout
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {WORKOUTS.map((w) => {
              const active = entry.workout === w;
              return (
                <button
                  key={w}
                  onClick={() => updateDay(td, { workout: w })}
                  className={`rounded-lg border px-3 py-2 text-xs transition ${
                    active
                      ? "border-accent/50 bg-accent/10 text-ink-primary"
                      : "border-line-subtle bg-bg-elevated/40 text-ink-tertiary hover:border-line"
                  }`}
                >
                  {w}
                </button>
              );
            })}
          </div>

          <div className="mt-6 mb-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
            <Droplet className="h-3 w-3" /> Hydration & mood
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-line-subtle bg-bg-elevated/40 px-3 py-2 text-sm">
              <span className="text-ink-secondary">
                Hit hydration target ({state.settings.hydrationTargetMl}ml)
              </span>
              <Toggle
                checked={entry.hydration}
                onChange={(v) => updateDay(td, { hydration: v })}
              />
            </div>
            <div className="rounded-lg border border-line-subtle bg-bg-elevated/40 px-3 py-2">
              <div className="mb-2 text-xs text-ink-tertiary">
                Mood (optional)
              </div>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((m) => (
                  <button
                    key={m}
                    onClick={() =>
                      updateDay(td, { mood: m as 1 | 2 | 3 | 4 | 5 })
                    }
                    className={`h-8 w-8 rounded-md border text-sm transition ${
                      entry.mood === m
                        ? "border-accent/50 bg-accent/15 text-accent"
                        : "border-line-subtle text-ink-tertiary hover:text-ink-primary"
                    }`}
                  >
                    {["😞", "😕", "😐", "🙂", "😄"][m - 1]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 h-28">
            <ResponsiveContainer>
              <BarChart data={workoutTrend} margin={{ top: 4, left: -36, right: 0, bottom: 0 }}>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#52525B", fontSize: 10 }}
                />
                <YAxis hide domain={[0, 1]} />
                <Tooltip
                  cursor={{ fill: "rgba(167,139,250,0.08)" }}
                  contentStyle={{
                    background: "#0E0E11",
                    border: "1px solid #26262F",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="workout" radius={[3, 3, 0, 0]} fill="#34D399" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </section>
    </div>
  );
}
