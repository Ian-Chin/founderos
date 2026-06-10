"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { greeting, today, lastNDays, shortDay } from "@/lib/date";
import { scoreDay, labelColor } from "@/lib/scoring";
import { quoteOfTheDay } from "@/lib/quotes";
import { ScoreRing } from "@/components/score-ring";
import { ScoreBreakdownList } from "@/components/score-breakdown";
import { GlassCard, Button, Toggle, Badge } from "@/components/ui/primitives";
import { StatCard } from "@/components/stat-card";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  Plus,
  Moon,
  Droplet,
  Dumbbell,
  Rocket,
  ShieldCheck,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
  YAxis,
} from "recharts";

export default function DashboardPage() {
  const { state, getDay, updateDay, ready } = useStore();
  const td = today();
  const entry = getDay(td);
  const score = scoreDay(entry);

  const trend = useMemo(
    () =>
      lastNDays(14).map((d) => ({
        day: shortDay(d),
        date: d,
        score: scoreDay(state.daily[d] ?? getDay(d)).total,
      })),
    [state.daily, getDay]
  );

  const week = lastNDays(7);
  const weekAvg =
    week.reduce((sum, d) => sum + scoreDay(state.daily[d] ?? getDay(d)).total, 0) /
    7;

  const startupActions7 = week.reduce(
    (a, d) => a + (state.daily[d]?.startupActions.length ?? 0),
    0
  );

  if (!ready) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-24 rounded-xl bg-bg-elevated/50" />
        <div className="h-96 rounded-xl bg-bg-elevated/50" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-1"
      >
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
          {td}
        </div>
        <h1 className="text-3xl font-medium tracking-tight text-ink-primary sm:text-4xl">
          {greeting(state.settings.name)}
        </h1>
        <p className="mt-1 flex items-center gap-2 text-sm text-ink-tertiary">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          "{quoteOfTheDay()}"
        </p>
      </motion.section>

      <section className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <GlassCard className="grid-bg overflow-hidden p-6 sm:p-8">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-10">
            <ScoreRing
              value={score.percent}
              label={score.label}
              sublabel={`${score.total} of ${score.max} points`}
            />
            <div className="flex-1 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
                Today's score
              </div>
              <div className="text-3xl font-semibold tracking-tight">
                <span className={labelColor(score.label)}>{score.total}</span>
                <span className="text-ink-muted">/{score.max}</span>
              </div>
              <p className="max-w-sm text-sm text-ink-tertiary">
                Track actions, not feelings. Every checkmark is a vote for the
                founder you're becoming.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link href="/checkin">
                  <Button variant="primary" size="sm">
                    Open check-in <ArrowRight className="h-3 w-3" />
                  </Button>
                </Link>
                <Link href="/analytics">
                  <Button variant="outline" size="sm">
                    See trends
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
                Score · last 14 days
              </div>
              <div className="mt-1 text-2xl font-semibold tracking-tight text-ink-primary">
                {weekAvg.toFixed(1)}
                <span className="ml-1 text-sm font-normal text-ink-tertiary">
                  7-day avg
                </span>
              </div>
            </div>
            <Badge tone="accent">{startupActions7} startup actions</Badge>
          </div>
          <div className="h-40">
            <ResponsiveContainer>
              <AreaChart data={trend} margin={{ top: 4, right: 0, bottom: 0, left: -28 }}>
                <defs>
                  <linearGradient id="grad-score" x1="0" y1="0" x2="0" y2="1">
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
                <YAxis hide domain={[0, 8]} />
                <Tooltip
                  contentStyle={{
                    background: "#0E0E11",
                    border: "1px solid #26262F",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "#A1A1AA" }}
                  itemStyle={{ color: "#F4F4F5" }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#A78BFA"
                  strokeWidth={2}
                  fill="url(#grad-score)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <GlassCard className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
                Daily inputs
              </div>
              <h2 className="mt-1 text-lg font-medium tracking-tight">
                What actually moved today
              </h2>
            </div>
          </div>
          <ScoreBreakdownList score={score} />

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <QuickToggle
              label="Sleep"
              icon={<Moon className="h-3 w-3" />}
              checked={entry.sleepBeforeTarget}
              onChange={(v) => updateDay(td, { sleepBeforeTarget: v })}
            />
            <QuickToggle
              label="Hydration"
              icon={<Droplet className="h-3 w-3" />}
              checked={entry.hydration}
              onChange={(v) => updateDay(td, { hydration: v })}
            />
            <QuickToggle
              label="Workout"
              icon={<Dumbbell className="h-3 w-3" />}
              checked={entry.workout !== "None"}
              onChange={(v) =>
                updateDay(td, { workout: v ? "Gym" : "None" })
              }
            />
            <QuickToggle
              label="No phone"
              icon={<ShieldCheck className="h-3 w-3" />}
              checked={entry.noPhoneInBed}
              onChange={(v) => updateDay(td, { noPhoneInBed: v })}
            />
          </div>
        </GlassCard>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <StatCard
            label="Weekly avg score"
            value={weekAvg.toFixed(1)}
            hint="Of 8 max"
            accent
          />
          <StatCard
            label={`${state.settings.startupName} actions`}
            value={startupActions7}
            hint="last 7 days"
          />
          <StatCard
            label="Workouts"
            value={week.filter((d) => state.daily[d]?.workout && state.daily[d].workout !== "None").length}
            hint="last 7 days"
          />
          <Link href="/startup" className="block">
            <GlassCard className="flex h-full items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-accent/15 text-accent">
                  <Rocket className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-medium text-ink-primary">
                    Log action for {state.settings.startupName}
                  </div>
                  <div className="text-xs text-ink-tertiary">
                    Ship · contact · learn
                  </div>
                </div>
              </div>
              <Plus className="h-4 w-4 text-ink-tertiary" />
            </GlassCard>
          </Link>
        </div>
      </section>
    </div>
  );
}

function QuickToggle({
  label,
  icon,
  checked,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onChange(!checked)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onChange(!checked);
        }
      }}
      className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs transition ${
        checked
          ? "border-accent/40 bg-accent/10 text-ink-primary"
          : "border-line-subtle bg-bg-elevated/40 text-ink-tertiary hover:border-line"
      }`}
    >
      <span className="flex items-center gap-1.5">
        {icon}
        {label}
      </span>
      <span onClick={(e) => e.stopPropagation()}>
        <Toggle checked={checked} onChange={onChange} />
      </span>
    </div>
  );
}
