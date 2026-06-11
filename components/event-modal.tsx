"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { CalendarEvent, EventColor } from "@/types";
import { Button } from "./ui/primitives";

interface Props {
  open: boolean;
  initial?: CalendarEvent | null;
  defaultDate?: string;
  defaultStart?: number; // minutes from midnight
  onClose: () => void;
  onSave: (patch: Omit<CalendarEvent, "id" | "createdAt">) => void;
  onDelete?: () => void;
}

const COLORS: { id: EventColor; label: string; swatch: string }[] = [
  { id: "accent", label: "Violet", swatch: "bg-accent" },
  { id: "success", label: "Green", swatch: "bg-success" },
  { id: "warn", label: "Amber", swatch: "bg-warn" },
  { id: "danger", label: "Red", swatch: "bg-danger" },
];

export function minutesToHHMM(m: number) {
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function hhmmToMinutes(v: string) {
  const [h, m] = v.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function EventModal({
  open,
  initial,
  defaultDate,
  defaultStart = 9 * 60,
  onClose,
  onSave,
  onDelete,
}: Props) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(defaultDate ?? new Date().toISOString().slice(0, 10));
  const [start, setStart] = useState(defaultStart);
  const [end, setEnd] = useState(defaultStart + 60);
  const [color, setColor] = useState<EventColor>("accent");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setTitle(initial.title);
      setDate(initial.date);
      setStart(initial.start);
      setEnd(initial.end);
      setColor(initial.color);
      setNotes(initial.notes ?? "");
    } else {
      setTitle("");
      setDate(defaultDate ?? new Date().toISOString().slice(0, 10));
      setStart(defaultStart);
      setEnd(Math.min(defaultStart + 60, 24 * 60));
      setColor("accent");
      setNotes("");
    }
  }, [open, initial, defaultDate, defaultStart]);

  if (!open) return null;

  function handleSave() {
    if (!title.trim() || end <= start) return;
    onSave({ title: title.trim(), date, start, end, color, notes });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-xl border border-line bg-bg-elevated shadow-2xl">
        <div className="flex items-center justify-between border-b border-line-subtle px-4 py-3">
          <div className="text-sm font-medium text-ink-primary">
            {initial ? "Edit event" : "New event"}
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
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            placeholder="Event title"
            className="w-full rounded-lg border border-line bg-bg-base px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
          />

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-3 sm:col-span-1">
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-line bg-bg-base px-3 py-2 text-sm text-ink-primary focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
                Start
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
                End
              </label>
              <input
                type="time"
                value={minutesToHHMM(end)}
                onChange={(e) => setEnd(hhmmToMinutes(e.target.value))}
                className="w-full rounded-lg border border-line bg-bg-base px-3 py-2 text-sm text-ink-primary focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
              />
            </div>
          </div>
          {end <= start && (
            <div className="text-[11px] text-danger">End time must be after start time.</div>
          )}

          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-tertiary">
              Color
            </label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setColor(c.id)}
                  title={c.label}
                  aria-label={c.label}
                  className={`grid h-7 w-7 place-items-center rounded-full border transition ${
                    color === c.id ? "border-ink-primary" : "border-transparent hover:border-line"
                  }`}
                >
                  <span className={`h-4 w-4 rounded-full ${c.swatch}`} />
                </button>
              ))}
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
            <Button onClick={handleSave} variant="primary" disabled={!title.trim() || end <= start}>
              {initial ? "Save" : "Create"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
