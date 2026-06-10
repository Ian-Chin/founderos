"use client";

import { useState, useMemo } from "react";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/page-header";
import {
  GlassCard,
  Button,
  Input,
  Select,
  Badge,
  EmptyState,
} from "@/components/ui/primitives";
import { today } from "@/lib/date";
import type {
  Priority,
  SchoolItem,
  SchoolKind,
  TaskStatus,
} from "@/types";
import { GraduationCap, Plus, Trash2, AlarmClock } from "lucide-react";

const PRIORITY_TONE: Record<Priority, "neutral" | "accent" | "warn" | "danger"> =
  {
    Low: "neutral",
    Medium: "accent",
    High: "warn",
    Critical: "danger",
  };

const STATUS_TONE: Record<TaskStatus, "success" | "warn" | "danger"> = {
  Completed: "success",
  Pending: "warn",
  Blocked: "danger",
};

export default function SchoolPage() {
  const { state, addSchool, updateSchool, removeSchool } = useStore();
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<SchoolKind>("Assignment");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [dueDate, setDueDate] = useState(today());

  function add() {
    if (!title.trim()) return;
    addSchool({
      title: title.trim(),
      kind,
      priority,
      dueDate,
      status: "Pending",
    });
    setTitle("");
  }

  const sorted = useMemo(
    () =>
      [...state.school].sort(
        (a, b) =>
          (a.status === "Completed" ? 1 : 0) - (b.status === "Completed" ? 1 : 0) ||
          parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime()
      ),
    [state.school]
  );

  const upcoming = sorted.filter((s) => s.status !== "Completed");

  return (
    <div>
      <PageHeader
        eyebrow="ACADEMIC"
        title="School"
        description="Assignments, presentations, projects, and exams — by urgency."
      />

      <section className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <GlassCard className="p-6">
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
            New deliverable
          </div>
          <div className="space-y-3">
            <Input
              placeholder="Title…"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && add()}
            />
            <div className="grid grid-cols-2 gap-2">
              <Select
                value={kind}
                onChange={(e) => setKind(e.target.value as SchoolKind)}
              >
                <option>Assignment</option>
                <option>Presentation</option>
                <option>Project</option>
                <option>Exam</option>
              </Select>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </Select>
            </div>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
            <Button variant="primary" onClick={add} className="w-full">
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-tertiary">
              Upcoming deadlines
            </div>
            <Badge tone="warn">
              <AlarmClock className="h-3 w-3" /> {upcoming.length} open
            </Badge>
          </div>

          {sorted.length === 0 ? (
            <EmptyState
              icon={<GraduationCap className="h-6 w-6" />}
              title="No deliverables yet"
              hint="Add your first assignment or exam."
            />
          ) : (
            <ul className="space-y-2">
              {sorted.map((s) => (
                <SchoolRow
                  key={s.id}
                  item={s}
                  onUpdate={(p) => updateSchool(s.id, p)}
                  onRemove={() => removeSchool(s.id)}
                />
              ))}
            </ul>
          )}
        </GlassCard>
      </section>
    </div>
  );
}

function SchoolRow({
  item,
  onUpdate,
  onRemove,
}: {
  item: SchoolItem;
  onUpdate: (p: Partial<SchoolItem>) => void;
  onRemove: () => void;
}) {
  const daysLeft = differenceInCalendarDays(
    parseISO(item.dueDate),
    parseISO(today())
  );
  const urgency =
    daysLeft < 0
      ? { tone: "danger" as const, label: `${Math.abs(daysLeft)}d overdue` }
      : daysLeft === 0
      ? { tone: "warn" as const, label: "Due today" }
      : daysLeft <= 3
      ? { tone: "warn" as const, label: `${daysLeft}d left` }
      : { tone: "neutral" as const, label: `${daysLeft}d left` };

  return (
    <li className="group rounded-lg border border-line-subtle bg-bg-elevated/40 p-3 transition hover:border-line">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`text-sm ${
                item.status === "Completed"
                  ? "text-ink-tertiary line-through"
                  : "text-ink-primary"
              }`}
            >
              {item.title}
            </span>
            <Badge tone="neutral">{item.kind}</Badge>
            <Badge tone={PRIORITY_TONE[item.priority]}>{item.priority}</Badge>
            {item.status !== "Completed" && (
              <Badge tone={urgency.tone}>{urgency.label}</Badge>
            )}
            <Badge tone={STATUS_TONE[item.status]}>{item.status}</Badge>
          </div>
          <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
            due {item.dueDate}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Select
            value={item.status}
            onChange={(e) =>
              onUpdate({ status: e.target.value as TaskStatus })
            }
            className="h-8 w-28 text-xs"
          >
            <option>Pending</option>
            <option>Completed</option>
            <option>Blocked</option>
          </Select>
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="opacity-0 group-hover:opacity-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </li>
  );
}
