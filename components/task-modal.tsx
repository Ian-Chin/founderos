"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Task, TaskKind, Priority, TaskStatus } from "@/types";
import { Button } from "./ui/primitives";

function minutesToHHMM(m?: number) {
  if (m === undefined) return "";
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

function hhmmToMinutes(v: string): number | undefined {
  if (!v) return undefined;
  const [h, m] = v.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

interface Props {
  open: boolean;
  initial?: Task | null;
  defaultKind?: TaskKind;
  defaultDate?: string;
  onClose: () => void;
  onSave: (patch: Omit<Task, "id" | "createdAt">) => void;
  onDelete?: () => void;
}

const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Critical"];
const STATUSES: TaskStatus[] = ["Pending", "Completed", "Blocked"];
const KINDS: TaskKind[] = ["todo", "work", "assignment"];

export function TaskModal({
  open,
  initial,
  defaultKind = "todo",
  defaultDate,
  onClose,
  onSave,
  onDelete,
}: Props) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [kind, setKind] = useState<TaskKind>(defaultKind);
  const [dueDate, setDueDate] = useState(defaultDate ?? new Date().toISOString().slice(0, 10));
  const [start, setStart] = useState<number | undefined>(undefined);
  const [end, setEnd] = useState<number | undefined>(undefined);
  const [priority, setPriority] = useState<Priority>("Medium");
  const [status, setStatus] = useState<TaskStatus>("Pending");

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setTitle(initial.title);
      setNotes(initial.notes ?? "");
      setKind(initial.kind);
      setDueDate(initial.dueDate);
      setStart(initial.start);
      setEnd(initial.end);
      setPriority(initial.priority);
      setStatus(initial.status);
    } else {
      setTitle("");
      setNotes("");
      setKind(defaultKind);
      setDueDate(defaultDate ?? new Date().toISOString().slice(0, 10));
      setStart(undefined);
      setEnd(undefined);
      setPriority("Medium");
      setStatus("Pending");
    }
  }, [open, initial, defaultKind, defaultDate]);

  if (!open) return null;

  function handleSave() {
    if (!title.trim()) return;
    // Normalize the optional time range: an end needs a start, and must come after it.
    let s = start;
    let e = end;
    if (s === undefined) e = undefined;
    else if (e === undefined || e <= s) e = Math.min(s + 60, 24 * 60);
    onSave({ title: title.trim(), notes, kind, dueDate, start: s, end: e, priority, status });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-xl border border-line bg-bg-elevated shadow-2xl">
        <div className="flex items-center justify-between border-b border-line-subtle px-4 py-3">
          <div className="text-sm font-medium text-ink-primary">
            {initial ? "Edit task" : "New task"}
          </div>
          <button onClick={onClose} className="text-ink-tertiary hover:text-ink-primary">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-4">
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title"
            className="w-full rounded-lg border border-line bg-bg-base px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
          />

          <div className="grid grid-cols-2 gap-2">
            <Select label="Kind" value={kind} onChange={(v) => setKind(v as TaskKind)} options={KINDS} />
            <Select label="Priority" value={priority} onChange={(v) => setPriority(v as Priority)} options={PRIORITIES} />
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                Due date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-line bg-bg-base px-3 py-2 text-sm text-ink-primary focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
              />
            </div>
            <Select label="Status" value={status} onChange={(v) => setStatus(v as TaskStatus)} options={STATUSES} />
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                Start time <span className="text-ink-muted">(optional)</span>
              </label>
              <input
                type="time"
                value={minutesToHHMM(start)}
                onChange={(e) => setStart(hhmmToMinutes(e.target.value))}
                className="w-full rounded-lg border border-line bg-bg-base px-3 py-2 text-sm text-ink-primary focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                End time
              </label>
              <input
                type="time"
                value={minutesToHHMM(end)}
                onChange={(e) => setEnd(hhmmToMinutes(e.target.value))}
                className="w-full rounded-lg border border-line bg-bg-base px-3 py-2 text-sm text-ink-primary focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-lg border border-line bg-bg-base px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-line-subtle px-4 py-3">
          {initial && onDelete ? (
            <button
              onClick={() => {
                onDelete();
                onClose();
              }}
              className="text-xs text-danger hover:underline"
            >
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button onClick={onClose} variant="ghost">Cancel</Button>
            <Button onClick={handleSave} variant="primary">
              {initial ? "Save" : "Create"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
}) {
  return (
    <div>
      <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-line bg-bg-base px-3 py-2 text-sm text-ink-primary focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
      >
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}
