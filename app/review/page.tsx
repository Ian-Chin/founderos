"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { lastNDays, shortDay } from "@/lib/date";
import { scoreDay } from "@/lib/scoring";
import { PageHeader } from "@/components/page-header";
import { GlassCard, Badge } from "@/components/ui/primitives";
import { StatCard } from "@/components/stat-card";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp, AlertTriangle, Lightbulb } from "lucide-react";

export default function ReviewPage() {
  const { state, getDay } = useStore();
  const week = useMemo(() => lastNDays(7), []);

  const rows = week.map((d) => ({
    date: d,
    day: shortDay(d),
    score: scoreDay(state.daily[d] ?? getDay(d)),
    entry: state.daily[d] ?? getDay(d),
  }));

  const avg = rows.reduce((a, r) => a + r.score.total, 0) / 7;
  const best = [...rows].sort((a, b) => b.score.total - a.score.total)[0];
  const worst = [...rows].sort((a, b) => a.score.total - b.score.total)[0];
  const workouts = rows.filter(
    (r) => r.entry.workout && r.entry.workout !== "None"
  ).length;
  const startupActs = rows.reduce(
    (a, r) => a + r.entry.startupActions.length,
    0
  );
  const workDone = rows.filter((r) => r.entry.workTaskDone).length;
  const schoolDone = rows.filter((r) => r.entry.schoolTaskDone).length;

  const wins = buildWins(rows);
  const challenges = buildChallenges(rows);
  const suggestions = buildSuggestions(rows);

  return (
    <div>
      <PageHeader
        eyebrow="LAST 7 DAYS"
        title="Weekly Review"
        description="Compounding only works if you look at the chart. Here's yours."
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-4">
        <StatCard label="Avg score" value={avg.toFixed(1)} hint="of 8" accent />
        <StatCard label="Best day" value={best.day} hint={`${best.score.total}/8`} />
        <StatCard label="Worst day" value={worst.day} hint={`${worst.score.total}/8`} />
        <StatCard label="Workouts" value={`${workouts}/7`} />
      </div>

      <GlassCard className="mb-6 p-6">
        <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
          Score curve
        </div>
        <div className="h-48">
          <ResponsiveContainer>
            <AreaChart data={rows} margin={{ top: 4, left: -28, right: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="rev-grad" x1="0" y1="0" x2="0" y2="1">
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
                formatter={(v: any) => [`${v}/8`, "Score"]}
              />
              <Area
                type="monotone"
                dataKey={(r: any) => r.score.total}
                stroke="#A78BFA"
                strokeWidth={2}
                fill="url(#rev-grad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <StatCard label="Startup actions" value={startupActs} />
        <StatCard label="Work tasks" value={`${workDone}/7`} />
        <StatCard label="School tasks" value={`${schoolDone}/7`} />
      </div>

      <section className="grid gap-6 lg:grid-cols-3">
        <InsightCard
          tone="success"
          icon={<TrendingUp className="h-3.5 w-3.5" />}
          title="Wins this week"
          items={wins}
        />
        <InsightCard
          tone="warn"
          icon={<AlertTriangle className="h-3.5 w-3.5" />}
          title="Challenges"
          items={challenges}
        />
        <InsightCard
          tone="accent"
          icon={<Lightbulb className="h-3.5 w-3.5" />}
          title="Try next week"
          items={suggestions}
        />
      </section>
    </div>
  );
}

function InsightCard({
  tone,
  icon,
  title,
  items,
}: {
  tone: "success" | "warn" | "accent";
  icon: React.ReactNode;
  title: string;
  items: string[];
}) {
  return (
    <GlassCard className="p-5">
      <div className="mb-3 flex items-center gap-2">
        <Badge tone={tone}>
          {icon} {title}
        </Badge>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-ink-tertiary">Nothing flagged.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((it, i) => (
            <li
              key={i}
              className="rounded-lg border border-line-subtle bg-bg-elevated/40 px-3 py-2 text-sm text-ink-secondary"
            >
              {it}
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}

function buildWins(rows: any[]) {
  const wins: string[] = [];
  const startup = rows.reduce(
    (a, r) => a + r.entry.startupActions.length,
    0
  );
  if (startup >= 5) wins.push(`${startup} startup actions logged — solid momentum.`);
  const workouts = rows.filter((r) => r.entry.workout !== "None").length;
  if (workouts >= 4) wins.push(`${workouts} workouts — body keeping pace with the mind.`);
  const goodDays = rows.filter((r) => r.score.total >= 6).length;
  if (goodDays >= 4) wins.push(`${goodDays} days at "Good" or better.`);
  const noPhone = rows.filter((r) => r.entry.noPhoneInBed).length;
  if (noPhone >= 5) wins.push(`${noPhone} phone-free nights.`);
  return wins;
}

function buildChallenges(rows: any[]) {
  const out: string[] = [];
  const lowSleep = rows.filter(
    (r) => (r.entry.hoursSlept ?? 0) > 0 && r.entry.hoursSlept < 6
  ).length;
  if (lowSleep >= 2) out.push(`${lowSleep} nights under 6 hours of sleep.`);
  const noStartup = rows.filter(
    (r) => r.entry.startupActions.length === 0
  ).length;
  if (noStartup >= 3) out.push(`${noStartup} days with zero startup actions.`);
  const gaming = rows.reduce((a, r) => a + (r.entry.gamingMinutes ?? 0), 0);
  if (gaming >= 240) out.push(`${gaming}m gaming this week — notice the trade-off.`);
  const phoneNights = rows.filter((r) => r.entry.phoneInBed).length;
  if (phoneNights >= 3) out.push(`${phoneNights} nights with phone in bed.`);
  return out;
}

function buildSuggestions(rows: any[]) {
  const out: string[] = [];
  const workouts = rows.filter((r) => r.entry.workout !== "None").length;
  if (workouts < 3) out.push("Aim for 3 workouts. Put them on the calendar now.");
  const startup = rows.reduce(
    (a, r) => a + r.entry.startupActions.length,
    0
  );
  if (startup < 5) out.push("Pre-commit one startup action per day for next week.");
  if (rows.filter((r) => r.entry.noPhoneInBed).length < 5)
    out.push("Charge your phone outside the bedroom.");
  if (out.length === 0) out.push("Keep stacking. The chart is what compounds.");
  return out;
}
