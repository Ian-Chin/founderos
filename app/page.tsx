"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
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
} from "lucide-react";
import { useStore, useStreak } from "@/lib/store";
import { levelFromXP, type Task, type TaskKind } from "@/types";
import { GlassCard, Button, Badge } from "@/components/ui/primitives";
import { StatCard } from "@/components/stat-card";
import { quoteOfTheDay } from "@/lib/quotes";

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

  return (
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-1"
      >
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
          {format(new Date(), "EEEE · MMM d, yyyy")}
        </div>
        <h1 className="text-3xl font-medium tracking-tight text-ink-primary sm:text-4xl">
          Good to see you, {name}.
        </h1>
        <p className="mt-1 flex items-center gap-2 text-sm text-ink-tertiary">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          "{quoteOfTheDay()}"
        </p>
      </motion.section>

      <section className="grid gap-3 sm:grid-cols-4">
        <StatCard label="Level" value={lvl.level} hint={`${lvl.current}/${lvl.needed} XP`} accent />
        <StatCard label="XP total" value={state.xp} hint="lifetime" />
        <StatCard label="Streak" value={`${streak}d`} hint="≥1 done/day" />
        <StatCard
          label="Open tasks"
          value={counts.todo + counts.work + counts.assignment}
          hint={`${overdue.length} overdue`}
        />
      </section>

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
