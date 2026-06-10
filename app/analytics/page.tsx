"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { lastNDays, shortDay } from "@/lib/date";
import { scoreDay } from "@/lib/scoring";
import { PageHeader } from "@/components/page-header";
import { GlassCard, Badge } from "@/components/ui/primitives";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const chartGrid = (
  <CartesianGrid stroke="#1F1F28" strokeDasharray="3 6" vertical={false} />
);
const axisTick = { fill: "#52525B", fontSize: 10 };

const tooltipStyle = {
  background: "#0E0E11",
  border: "1px solid #26262F",
  borderRadius: 8,
  fontSize: 12,
};

export default function AnalyticsPage() {
  const { state, getDay } = useStore();
  const days = useMemo(() => lastNDays(30), []);

  const series = days.map((d) => {
    const e = state.daily[d] ?? getDay(d);
    return {
      day: shortDay(d),
      date: d,
      score: scoreDay(e).total,
      sleep: e.hoursSlept ?? 0,
      workouts: e.workout && e.workout !== "None" ? 1 : 0,
      startup: e.startupActions.length,
      work: e.workTaskDone ? 1 : 0,
      school: e.schoolTaskDone ? 1 : 0,
      gaming: e.gamingMinutes ?? 0,
    };
  });

  return (
    <div>
      <PageHeader
        eyebrow="DATA"
        title="Analytics"
        description="Inputs over time. The chart is the strategy."
      >
        <Badge tone="accent">30-day window</Badge>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-2">
        <Chart title="Daily score">
          <AreaChart data={series} margin={{ top: 4, left: -22, right: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="a-score" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A78BFA" stopOpacity={0.6} />
                <stop offset="100%" stopColor="#A78BFA" stopOpacity={0} />
              </linearGradient>
            </defs>
            {chartGrid}
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={axisTick} interval={3} />
            <YAxis axisLine={false} tickLine={false} tick={axisTick} domain={[0, 8]} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="score" stroke="#A78BFA" strokeWidth={2} fill="url(#a-score)" />
          </AreaChart>
        </Chart>

        <Chart title="Sleep hours">
          <LineChart data={series} margin={{ top: 4, left: -22, right: 4, bottom: 0 }}>
            {chartGrid}
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={axisTick} interval={3} />
            <YAxis axisLine={false} tickLine={false} tick={axisTick} domain={[0, 12]} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="sleep" stroke="#34D399" strokeWidth={2} dot={false} />
          </LineChart>
        </Chart>

        <Chart title="Startup actions">
          <BarChart data={series} margin={{ top: 4, left: -22, right: 4, bottom: 0 }}>
            {chartGrid}
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={axisTick} interval={3} />
            <YAxis axisLine={false} tickLine={false} tick={axisTick} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(167,139,250,0.06)" }} />
            <Bar dataKey="startup" radius={[3, 3, 0, 0]} fill="#A78BFA" />
          </BarChart>
        </Chart>

        <Chart title="Work vs School completion">
          <BarChart data={series} margin={{ top: 4, left: -22, right: 4, bottom: 0 }}>
            {chartGrid}
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={axisTick} interval={3} />
            <YAxis axisLine={false} tickLine={false} tick={axisTick} domain={[0, 2]} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(167,139,250,0.06)" }} />
            <Bar dataKey="work" stackId="a" radius={[0, 0, 0, 0]} fill="#FBBF24" />
            <Bar dataKey="school" stackId="a" radius={[3, 3, 0, 0]} fill="#60A5FA" />
          </BarChart>
        </Chart>

        <Chart title="Gaming minutes" className="lg:col-span-2">
          <AreaChart data={series} margin={{ top: 4, left: -22, right: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="a-gaming" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F87171" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#F87171" stopOpacity={0} />
              </linearGradient>
            </defs>
            {chartGrid}
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={axisTick} interval={2} />
            <YAxis axisLine={false} tickLine={false} tick={axisTick} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="gaming" stroke="#F87171" strokeWidth={2} fill="url(#a-gaming)" />
          </AreaChart>
        </Chart>
      </div>
    </div>
  );
}

function Chart({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactElement;
}) {
  return (
    <GlassCard className={`p-5 ${className ?? ""}`}>
      <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
        {title}
      </div>
      <div className="h-56">
        <ResponsiveContainer>{children}</ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
