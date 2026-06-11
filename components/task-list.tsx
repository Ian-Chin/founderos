"use client";

import { useState } from "react";
import { Plus, CheckCircle2, Circle, Trash2, AlertOctagon } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Task, TaskKind, Priority } from "@/types";
import { GlassCard, Badge, Button } from "./ui/primitives";
import { TaskModal } from "./task-modal";
import { format } from "date-fns";

const PRIORITY_TONE: Record<Priority, "neutral" | "success" | "warn" | "danger" | "accent"> = {
  Low: "neutral",
  Medium: "accent",
  High: "warn",
  Critical: "danger",
};

export function TaskList({
  kind,
  title,
  description,
  embedded = false,
}: {
  kind: TaskKind;
  title: string;
  description: string;
  /** Render without the page header — for use inside another page's layout. */
  embedded?: boolean;
}) {
  const { state, addTask, updateTask, removeTask, toggleTask } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  const items = state.tasks
    .filter((t) => t.kind === kind)
    .sort((a, b) => {
      if (a.status === "Completed" && b.status !== "Completed") return 1;
      if (a.status !== "Completed" && b.status === "Completed") return -1;
      return a.dueDate.localeCompare(b.dueDate);
    });

  const todayISO = new Date().toISOString().slice(0, 10);

  return (
    <div>
      {embedded ? (
        <div className="mb-4 flex justify-end">
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" /> New task
          </Button>
        </div>
      ) : (
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-line-subtle pb-6">
          <div>
            <h1 className="text-2xl font-medium tracking-tight text-ink-primary sm:text-3xl">{title}</h1>
            <p className="mt-2 max-w-2xl text-sm text-ink-tertiary">{description}</p>
          </div>
          <Button
            variant="primary"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" /> New
          </Button>
        </div>
      )}

      {items.length === 0 ? (
        <GlassCard className="grid place-items-center p-12 text-sm text-ink-tertiary">
          Nothing yet. Hit New to start.
        </GlassCard>
      ) : (
        <div className="grid gap-2">
          {items.map((t) => {
            const overdue = t.status !== "Completed" && t.dueDate < todayISO;
            return (
              <GlassCard
                key={t.id}
                className="flex items-center gap-3 p-3 transition hover:border-ink-muted"
              >
                <button
                  onClick={() => toggleTask(t.id)}
                  className="shrink-0 text-ink-tertiary hover:text-accent"
                  aria-label="Toggle complete"
                >
                  {t.status === "Completed" ? (
                    <CheckCircle2 className="h-5 w-5 text-accent" />
                  ) : (
                    <Circle className="h-5 w-5" />
                  )}
                </button>

                <button
                  onClick={() => {
                    setEditing(t);
                    setModalOpen(true);
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <div
                    className={`truncate text-sm ${
                      t.status === "Completed"
                        ? "text-ink-muted line-through"
                        : "text-ink-primary"
                    }`}
                  >
                    {t.title}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-tertiary">
                    <span className={overdue ? "text-danger" : ""}>
                      {format(new Date(t.dueDate + "T00:00"), "MMM d")}
                    </span>
                    {t.status === "Blocked" && (
                      <span className="flex items-center gap-1 text-warn">
                        <AlertOctagon className="h-3 w-3" /> Blocked
                      </span>
                    )}
                  </div>
                </button>

                <Badge tone={PRIORITY_TONE[t.priority]}>{t.priority}</Badge>

                <button
                  onClick={() => removeTask(t.id)}
                  className="text-ink-muted hover:text-danger"
                  aria-label="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </GlassCard>
            );
          })}
        </div>
      )}

      <TaskModal
        open={modalOpen}
        initial={editing}
        defaultKind={kind}
        onClose={() => setModalOpen(false)}
        onSave={(patch) => {
          if (editing) updateTask(editing.id, patch);
          else addTask(patch);
        }}
        onDelete={editing ? () => removeTask(editing.id) : undefined}
      />
    </div>
  );
}
