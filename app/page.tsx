"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  ArrowRight,
  Sparkles,
  ListTodo,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  Circle,
  CalendarDays,
  Flame,
} from "lucide-react";
import { useStore, useStreak } from "@/lib/store";
import { levelFromXP, type Task, type TaskKind } from "@/types";
import { GlassCard, Button, Badge } from "@/components/ui/primitives";
import { quoteOfTheDay } from "@/lib/quotes";
import { bannerStyle } from "@/lib/banner";
import { RankBadge, rankFromLevel, RANK_TIERS } from "@/components/rank-badge";

const GREETINGS = [
  "Good to see you, {name}.",
  "Welcome back, {name}.",
  "There you are, {name}.",
  "Ready when you are, {name}.",
  "Let's make it count, {name}.",
  "Back in the saddle, {name}.",
  "What's the move, {name}?",
  "Let's ship something, {name}.",
  "One day closer, {name}.",
  "Heads down, {name}.",
  "Showtime, {name}.",
  "First things first, {name}.",
  "Eyes on the prize, {name}.",
  "Steady wins, {name}.",
  "Hey {name} — let's go.",
  "Game on, {name}.",
  "Sharp focus, {name}.",
  "Pick the right battle, {name}.",
  "Another day, another build, {name}.",
  "Make today count, {name}.",
];

const KIND_META: Record<
  TaskKind,
  { label: string; href: string; icon: React.ComponentType<{ className?: string }>; tone: string }
> = {
  todo: { label: "Todo", href: "/todoist", icon: ListTodo, tone: "text-accent" },
  work: { label: "Work", href: "/work", icon: Briefcase, tone: "text-warn" },
  assignment: { label: "Assignment", href: "/assignments", icon: GraduationCap, tone: "text-success" },
};

export default function DashboardPage() {
  const { state, ready, toggleTask } = useStore();
  const streak = useStreak();
  const lvl = levelFromXP(state.xp);

  const today = new Date().toISOString().slice(0, 10);
  const todayTasks = useMemo(
    () => state.tasks.filter((t) => t.dueDate === today),
    [state.tasks, today]
  );
  const overdue = useMemo(
    () =>
      state.tasks.filter(
        (t) => t.status !== "Completed" && t.dueDate < today
      ),
    [state.tasks, today]
  );
  const upcoming = useMemo(
    () =>
      state.tasks
        .filter((t) => t.status !== "Completed" && t.dueDate > today)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 6),
    [state.tasks, today]
  );

  const counts = {
    todo: state.tasks.filter((t) => t.kind === "todo" && t.status !== "Completed").length,
    work: state.tasks.filter((t) => t.kind === "work" && t.status !== "Completed").length,
    assignment: state.tasks.filter((t) => t.kind === "assignment" && t.status !== "Completed").length,
  };

  if (!ready) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-24 rounded-xl bg-bg-elevated/50" />
        <div className="h-96 rounded-xl bg-bg-elevated/50" />
      </div>
    );
  }

  const name = state.settings.name || "Ian";

  // Pick a fresh greeting after mount — avoids SSR/CSR hydration mismatch
  // and gives a new one on every refresh.
  const [greeting, setGreeting] = useState(GREETINGS[0]);
  useEffect(() => {
    const pick = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
    setGreeting(pick);
  }, []);

  return (
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative -mx-4 -mt-6 overflow-hidden sm:-mx-6 lg:-mx-8"
      >
        <div
          className="absolute inset-0"
          style={bannerStyle(state.settings.bannerUrl)}
          aria-hidden
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-transparent from-0% via-bg-base/70 via-55% to-bg-base to-95%"
          aria-hidden
        />
        <div className="relative flex flex-col items-start gap-6 px-4 pb-10 pt-16 sm:px-6 sm:pb-14 sm:pt-20 lg:flex-row lg:items-end lg:justify-between lg:gap-8 lg:px-8">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
              {format(new Date(), "EEEE · MMM d, yyyy")}
            </div>
            <h1 className="text-3xl font-medium tracking-tight text-ink-primary drop-shadow-sm sm:text-4xl">
              {greeting.replace("{name}", name)}
            </h1>
            <p className="mt-1 flex items-center gap-2 text-sm text-ink-secondary">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              "{quoteOfTheDay()}"
            </p>
          </div>
          <div className="w-full lg:w-[340px] lg:shrink-0">
            <ProgressBar level={lvl.level} current={lvl.current} needed={lvl.needed} streak={streak} />
          </div>
        </div>
      </motion.section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <GlassCard className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
                Today · {todayTasks.length} task{todayTasks.length === 1 ? "" : "s"}
              </div>
              <h2 className="mt-1 text-lg font-medium tracking-tight">
                Today's queue
              </h2>
            </div>
            <Link href="/calendar">
              <Button variant="outline" size="sm">
                Calendar <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>

          {todayTasks.length === 0 ? (
            <div className="grid place-items-center rounded-lg border border-dashed border-line-subtle py-10 text-xs text-ink-tertiary">
              No tasks for today. Add one from any list.
            </div>
          ) : (
            <div className="grid gap-1.5">
              {todayTasks.map((t) => (
                <TaskRow key={t.id} task={t} onToggle={() => toggleTask(t.id)} />
              ))}
            </div>
          )}
        </GlassCard>

        <div className="space-y-3">
          {(Object.keys(KIND_META) as TaskKind[]).map((k) => {
            const meta = KIND_META[k];
            const Icon = meta.icon;
            return (
              <Link key={k} href={meta.href} className="block">
                <GlassCard className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className={`grid h-9 w-9 place-items-center rounded-lg bg-bg-base ${meta.tone}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-ink-primary">{meta.label}</div>
                      <div className="text-xs text-ink-tertiary">
                        {counts[k]} open
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-ink-muted" />
                </GlassCard>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        {overdue.length > 0 && (
          <GlassCard className="p-6">
            <div className="mb-3 flex items-center justify-between">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-danger">
                Overdue · {overdue.length}
              </div>
              <Badge tone="danger">Catch up</Badge>
            </div>
            <div className="grid gap-1.5">
              {overdue.slice(0, 5).map((t) => (
                <TaskRow key={t.id} task={t} onToggle={() => toggleTask(t.id)} showDate />
              ))}
            </div>
          </GlassCard>
        )}

        <GlassCard className="p-6">
          <div className="mb-3 flex items-center justify-between">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
              Upcoming
            </div>
            <CalendarDays className="h-3.5 w-3.5 text-ink-tertiary" />
          </div>
          {upcoming.length === 0 ? (
            <div className="text-xs text-ink-tertiary">Nothing on the horizon.</div>
          ) : (
            <div className="grid gap-1.5">
              {upcoming.map((t) => (
                <TaskRow key={t.id} task={t} onToggle={() => toggleTask(t.id)} showDate />
              ))}
            </div>
          )}
        </GlassCard>
      </section>
    </div>
  );
}

function TaskRow({
  task,
  onToggle,
  showDate,
}: {
  task: Task;
  onToggle: () => void;
  showDate?: boolean;
}) {
  const meta = KIND_META[task.kind];
  return (
    <div className="flex items-center gap-3 rounded-lg border border-line-subtle bg-bg-base/50 px-3 py-2">
      <button
        onClick={onToggle}
        className="shrink-0 text-ink-tertiary hover:text-accent"
        aria-label="Toggle complete"
      >
        {task.status === "Completed" ? (
          <CheckCircle2 className="h-4 w-4 text-accent" />
        ) : (
          <Circle className="h-4 w-4" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <div
          className={`truncate text-sm ${
            task.status === "Completed"
              ? "text-ink-muted line-through"
              : "text-ink-primary"
          }`}
        >
          {task.title}
        </div>
        <div className="flex items-center gap-2 text-[11px] text-ink-tertiary">
          <span className={meta.tone}>{meta.label}</span>
          {showDate && <span>· {format(new Date(task.dueDate + "T00:00"), "MMM d")}</span>}
        </div>
      </div>
      <span className="font-mono text-[10px] uppercase text-ink-tertiary">
        {task.priority}
      </span>
    </div>
  );
}

function ProgressBar({
  level,
  current,
  needed,
  streak,
}: {
  level: number;
  current: number;
  needed: number;
  streak: number;
}) {
  const pct = Math.min(100, Math.round((current / needed) * 100));
  const rank = rankFromLevel(level);
  const [hover, setHover] = useState(false);
  return (
    <section className="flex items-center gap-3 rounded-xl border border-line/70 bg-bg-elevated/70 px-3 py-2.5 backdrop-blur-md">
      {/* Streak — left */}
      <div className="flex shrink-0 items-center gap-1.5">
        <span className="grid h-7 w-7 place-items-center rounded-md bg-gradient-to-br from-warn/30 to-danger/30 text-warn shadow-inner">
          <Flame className="h-3.5 w-3.5" />
        </span>
        <span className="text-sm font-semibold text-ink-primary">{streak}d</span>
      </div>

      {/* XP bar — center */}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate font-mono text-[9px] uppercase tracking-wider text-ink-tertiary">
            {rank.title}
          </span>
          <span className="shrink-0 font-mono text-[9px] text-ink-secondary">
            {current}/{needed}
          </span>
        </div>
        <div className="relative h-2 overflow-hidden rounded-full bg-bg-base">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent to-accent-glow transition-[width] duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Rank badge — right */}
      <div
        className="relative shrink-0"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        <RankBadge level={level} small />
        {hover && (
          <div className="absolute right-0 top-full z-30 mt-2 w-64 rounded-lg border border-line bg-bg-elevated p-3 text-[11px] shadow-xl">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
              Rank tiers
            </div>
            <div className="grid gap-1.5">
              {RANK_TIERS.map((t) => {
                const active = level >= t.min && level <= t.max;
                return (
                  <div
                    key={t.id}
                    className={`flex items-center gap-2 rounded px-1.5 py-1 ${
                      active ? "bg-bg-hover" : ""
                    }`}
                  >
                    <RankBadge level={t.min} small />
                    <div className="min-w-0">
                      <div className={`text-xs ${active ? "text-ink-primary" : "text-ink-secondary"}`}>
                        {t.title}
                      </div>
                      <div className="text-[10px] text-ink-tertiary">
                        Lv {t.min}
                        {t.max === Infinity ? "+" : `–${t.max}`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
