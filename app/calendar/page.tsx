"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from "date-fns";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { TaskModal } from "@/components/task-modal";
import { EventModal, minutesToHHMM } from "@/components/event-modal";
import { Button } from "@/components/ui/primitives";
import type { CalendarEvent, EventColor, Task, TaskKind } from "@/types";

type View = "day" | "week" | "month" | "year";

const HOUR_PX = 48;

const KIND_TONE: Record<TaskKind, string> = {
  todo: "bg-accent/15 text-accent border-accent/30",
  work: "bg-warn/15 text-warn border-warn/30",
  assignment: "bg-success/15 text-success border-success/30",
};

const EVENT_TONE: Record<EventColor, string> = {
  accent: "border-accent/50 bg-accent/20 text-accent hover:bg-accent/30",
  success: "border-success/50 bg-success/20 text-success hover:bg-success/30",
  warn: "border-warn/50 bg-warn/20 text-warn hover:bg-warn/30",
  danger: "border-danger/50 bg-danger/20 text-danger hover:bg-danger/30",
};

const EVENT_DOT: Record<EventColor, string> = {
  accent: "bg-accent",
  success: "bg-success",
  warn: "bg-warn",
  danger: "bg-danger",
};

function iso(d: Date) {
  return format(d, "yyyy-MM-dd");
}

// A timed block on the grid: either an event or a task (tasks without a
// time default to 9:00–10:00).
type GridItem =
  | { type: "event"; start: number; end: number; event: CalendarEvent }
  | { type: "task"; start: number; end: number; task: Task };

const DEFAULT_TASK_START = 9 * 60;

function toGridItems(events: CalendarEvent[], tasks: Task[]): GridItem[] {
  return [
    ...events.map((event): GridItem => ({ type: "event", start: event.start, end: event.end, event })),
    ...tasks.map((task): GridItem => {
      const start = task.start ?? DEFAULT_TASK_START;
      const end = task.end ?? Math.min(start + 60, 24 * 60);
      return { type: "task", start, end, task };
    }),
  ];
}

// Assign overlapping blocks to side-by-side columns.
function layoutDay(items: GridItem[]) {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.end - a.end);
  const colEnds: number[] = [];
  const placed = sorted.map((item) => {
    let col = colEnds.findIndex((end) => end <= item.start);
    if (col === -1) {
      col = colEnds.length;
      colEnds.push(item.end);
    } else {
      colEnds[col] = item.end;
    }
    return { item, col };
  });
  const totalCols = Math.max(colEnds.length, 1);
  return placed.map((p) => ({ ...p, totalCols }));
}

export default function CalendarPage() {
  const { state, addTask, updateTask, removeTask, addEvent, updateEvent, removeEvent } =
    useStore();
  const weekStartsOn = state.settings.startOfWeek;

  const [view, setView] = useState<View>("week");
  const [cursor, setCursor] = useState(new Date());

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [draftStart, setDraftStart] = useState(9 * 60);
  const [draftDate, setDraftDate] = useState(iso(new Date()));

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of state.events) {
      const arr = map.get(e.date) ?? [];
      arr.push(e);
      map.set(e.date, arr);
    }
    return map;
  }, [state.events]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const t of state.tasks) {
      const arr = map.get(t.dueDate) ?? [];
      arr.push(t);
      map.set(t.dueDate, arr);
    }
    return map;
  }, [state.tasks]);

  const busyDates = useMemo(() => {
    const set = new Set<string>();
    for (const e of state.events) set.add(e.date);
    for (const t of state.tasks) set.add(t.dueDate);
    return set;
  }, [state.events, state.tasks]);

  function navigate(dir: -1 | 1) {
    setCursor((c) => {
      if (view === "day") return addDays(c, dir);
      if (view === "week") return addWeeks(c, dir);
      if (view === "month") return addMonths(c, dir);
      return addYears(c, dir);
    });
  }

  const rangeLabel = useMemo(() => {
    if (view === "day") return format(cursor, "EEEE, MMMM d, yyyy");
    if (view === "week") {
      const ws = startOfWeek(cursor, { weekStartsOn });
      const we = endOfWeek(cursor, { weekStartsOn });
      return isSameMonth(ws, we)
        ? `${format(ws, "MMMM d")} – ${format(we, "d, yyyy")}`
        : `${format(ws, "MMM d")} – ${format(we, "MMM d, yyyy")}`;
    }
    if (view === "month") return format(cursor, "MMMM yyyy");
    return format(cursor, "yyyy");
  }, [view, cursor, weekStartsOn]);

  function openNewEvent(date: string, startMinutes?: number) {
    const now = new Date();
    setEditingEvent(null);
    setDraftDate(date);
    setDraftStart(
      startMinutes ?? Math.min((now.getHours() + 1) * 60, 23 * 60)
    );
    setEventModalOpen(true);
  }

  function openEditEvent(e: CalendarEvent) {
    setEditingEvent(e);
    setEventModalOpen(true);
  }

  function openEditTask(t: Task) {
    setEditingTask(t);
    setTaskModalOpen(true);
  }

  function goToDay(d: Date) {
    setCursor(d);
    setView("day");
  }

  const gridDays =
    view === "day"
      ? [cursor]
      : view === "week"
      ? eachDayOfInterval({
          start: startOfWeek(cursor, { weekStartsOn }),
          end: endOfWeek(cursor, { weekStartsOn }),
        })
      : [];

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle pb-4">
        <div className="flex items-center gap-2">
          <h1 className="mr-2 text-xl font-medium tracking-tight text-ink-primary">Calendar</h1>
          <button
            onClick={() => setCursor(new Date())}
            className="rounded-md border border-line-subtle bg-bg-elevated/50 px-2.5 py-1.5 text-xs text-ink-secondary hover:border-ink-muted hover:text-ink-primary"
          >
            Today
          </button>
          <button
            onClick={() => navigate(-1)}
            className="grid h-8 w-8 place-items-center rounded-md border border-line-subtle bg-bg-elevated/50 text-ink-secondary hover:border-ink-muted hover:text-ink-primary"
            aria-label="Previous"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => navigate(1)}
            className="grid h-8 w-8 place-items-center rounded-md border border-line-subtle bg-bg-elevated/50 text-ink-secondary hover:border-ink-muted hover:text-ink-primary"
            aria-label="Next"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="ml-1 text-sm font-medium text-ink-primary">{rangeLabel}</div>
        </div>

        <div className="flex items-center gap-2">
          {/* View filter */}
          <div className="flex rounded-lg border border-line bg-bg-elevated/60 p-0.5">
            {(["day", "week", "month", "year"] as View[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition ${
                  view === v
                    ? "bg-bg-hover text-ink-primary"
                    : "text-ink-tertiary hover:text-ink-secondary"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          {/* Create — top right */}
          <Button variant="primary" size="sm" onClick={() => openNewEvent(iso(cursor))}>
            <Plus className="h-3.5 w-3.5" /> Create
          </Button>
        </div>
      </div>

      <div className="flex gap-5">
        {/* Main view */}
        <div className="min-w-0 flex-1">
          {(view === "day" || view === "week") && (
            <TimeGrid
              days={gridDays}
              eventsByDate={eventsByDate}
              tasksByDate={tasksByDate}
              onSlotClick={(date, minutes) => openNewEvent(date, minutes)}
              onEventClick={openEditEvent}
              onTaskClick={openEditTask}
              onDayHeaderClick={goToDay}
            />
          )}

          {view === "month" && (
            <MonthGrid
              cursor={cursor}
              weekStartsOn={weekStartsOn}
              eventsByDate={eventsByDate}
              tasksByDate={tasksByDate}
              onDayClick={(d) => setCursor(d)}
              onDayDoubleClick={(d) => openNewEvent(iso(d))}
              onMoreClick={goToDay}
              onNewClick={(d) => openNewEvent(iso(d))}
              onEventClick={openEditEvent}
              onTaskClick={openEditTask}
            />
          )}

          {view === "year" && (
            <YearGrid
              cursor={cursor}
              weekStartsOn={weekStartsOn}
              busyDates={busyDates}
              onDayClick={goToDay}
              onMonthClick={(d) => {
                setCursor(d);
                setView("month");
              }}
            />
          )}
        </div>

        {/* Right sidebar — mini calendar */}
        <aside className="hidden w-60 shrink-0 xl:block">
          <MiniCalendar
            cursor={cursor}
            weekStartsOn={weekStartsOn}
            busyDates={busyDates}
            onSelect={(d) => setCursor(d)}
          />
          <UpcomingList
            date={iso(cursor)}
            events={eventsByDate.get(iso(cursor)) ?? []}
            tasks={tasksByDate.get(iso(cursor)) ?? []}
            onEventClick={openEditEvent}
            onTaskClick={openEditTask}
          />
        </aside>
      </div>

      <EventModal
        open={eventModalOpen}
        initial={editingEvent}
        defaultDate={draftDate}
        defaultStart={draftStart}
        onClose={() => setEventModalOpen(false)}
        onSave={(patch) => {
          if (editingEvent) updateEvent(editingEvent.id, patch);
          else addEvent(patch);
        }}
        onDelete={editingEvent ? () => removeEvent(editingEvent.id) : undefined}
      />

      <TaskModal
        open={taskModalOpen}
        initial={editingTask}
        defaultDate={iso(cursor)}
        onClose={() => setTaskModalOpen(false)}
        onSave={(patch) => {
          if (editingTask) updateTask(editingTask.id, patch);
          else addTask(patch);
        }}
        onDelete={editingTask ? () => removeTask(editingTask.id) : undefined}
      />
    </div>
  );
}

/* ---------------- Day / Week time grid ---------------- */

function TimeGrid({
  days,
  eventsByDate,
  tasksByDate,
  onSlotClick,
  onEventClick,
  onTaskClick,
  onDayHeaderClick,
}: {
  days: Date[];
  eventsByDate: Map<string, CalendarEvent[]>;
  tasksByDate: Map<string, Task[]>;
  onSlotClick: (date: string, minutes: number) => void;
  onEventClick: (e: CalendarEvent) => void;
  onTaskClick: (t: Task) => void;
  onDayHeaderClick: (d: Date) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [nowMinutes, setNowMinutes] = useState(() => {
    const n = new Date();
    return n.getHours() * 60 + n.getMinutes();
  });

  useEffect(() => {
    const id = setInterval(() => {
      const n = new Date();
      setNowMinutes(n.getHours() * 60 + n.getMinutes());
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    // Open the grid around the start of the working day.
    scrollRef.current?.scrollTo({ top: 7 * HOUR_PX });
  }, []);

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-bg-elevated/30">
      {/* Day/date header */}
      <div className="flex border-b border-line-subtle bg-bg-elevated/50">
        <div className="w-14 shrink-0" />
        {days.map((d) => (
          <button
            key={iso(d)}
            onClick={() => onDayHeaderClick(d)}
            className="flex flex-1 flex-col items-center gap-0.5 border-l border-line-subtle py-2 hover:bg-bg-hover/30"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary">
              {format(d, "EEE")}
            </span>
            <span
              className={`grid h-8 w-8 place-items-center rounded-full text-sm font-medium ${
                isToday(d) ? "bg-accent text-white" : "text-ink-primary"
              }`}
            >
              {format(d, "d")}
            </span>
          </button>
        ))}
      </div>

      {/* Scrollable time grid */}
      <div ref={scrollRef} className="max-h-[65vh] overflow-y-auto">
        <div className="flex">
          {/* Time gutter */}
          <div className="w-14 shrink-0">
            {Array.from({ length: 24 }, (_, h) => (
              <div key={h} className="relative" style={{ height: HOUR_PX }}>
                <span className="absolute -top-2 right-2 font-mono text-[10px] text-ink-muted">
                  {h === 0 ? "" : `${String(h).padStart(2, "0")}:00`}
                </span>
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map((d) => {
            const dayISO = iso(d);
            const placed = layoutDay(
              toGridItems(eventsByDate.get(dayISO) ?? [], tasksByDate.get(dayISO) ?? [])
            );
            const today = isToday(d);
            return (
              <div
                key={dayISO}
                className="relative flex-1 border-l border-line-subtle"
                style={{ height: 24 * HOUR_PX }}
              >
                {/* Hour slots */}
                {Array.from({ length: 24 }, (_, h) => (
                  <div
                    key={h}
                    onClick={() => onSlotClick(dayISO, h * 60)}
                    className="cursor-pointer border-b border-line-subtle/60 transition hover:bg-bg-hover/30"
                    style={{ height: HOUR_PX }}
                  />
                ))}

                {/* Events + scheduled tasks */}
                {placed.map(({ item, col, totalCols }) => {
                  const top = (item.start / 60) * HOUR_PX;
                  const height = Math.max(((item.end - item.start) / 60) * HOUR_PX, 18);
                  const width = 100 / totalCols;
                  const style = {
                    top,
                    height,
                    left: `calc(${col * width}% + 2px)`,
                    width: `calc(${width}% - 4px)`,
                  };
                  if (item.type === "event") {
                    const event = item.event;
                    return (
                      <button
                        key={`e-${event.id}`}
                        onClick={() => onEventClick(event)}
                        className={`absolute overflow-hidden rounded-md border px-1.5 py-0.5 text-left text-[10px] leading-tight transition ${EVENT_TONE[event.color]}`}
                        style={style}
                      >
                        <div className="truncate font-medium">{event.title}</div>
                        {height >= 32 && (
                          <div className="truncate opacity-80">
                            {minutesToHHMM(event.start)} – {minutesToHHMM(event.end)}
                          </div>
                        )}
                      </button>
                    );
                  }
                  const task = item.task;
                  return (
                    <button
                      key={`t-${task.id}`}
                      onClick={() => onTaskClick(task)}
                      className={`absolute overflow-hidden rounded-md border px-1.5 py-0.5 text-left text-[10px] leading-tight transition ${KIND_TONE[task.kind]} ${
                        task.status === "Completed" ? "line-through opacity-60" : ""
                      }`}
                      style={style}
                    >
                      <div className="truncate font-medium">{task.title}</div>
                      {height >= 32 && (
                        <div className="truncate opacity-80">
                          {minutesToHHMM(item.start)} – {minutesToHHMM(item.end)}
                        </div>
                      )}
                    </button>
                  );
                })}

                {/* Current time indicator */}
                {today && (
                  <div
                    className="pointer-events-none absolute left-0 right-0 z-10"
                    style={{ top: (nowMinutes / 60) * HOUR_PX }}
                  >
                    <div className="relative h-px bg-danger">
                      <span className="absolute -left-1 -top-[3px] h-[7px] w-[7px] rounded-full bg-danger" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Month grid ---------------- */

function MonthGrid({
  cursor,
  weekStartsOn,
  eventsByDate,
  tasksByDate,
  onDayClick,
  onDayDoubleClick,
  onMoreClick,
  onNewClick,
  onEventClick,
  onTaskClick,
}: {
  cursor: Date;
  weekStartsOn: 0 | 1;
  eventsByDate: Map<string, CalendarEvent[]>;
  tasksByDate: Map<string, Task[]>;
  onDayClick: (d: Date) => void;
  onDayDoubleClick: (d: Date) => void;
  onMoreClick: (d: Date) => void;
  onNewClick: (d: Date) => void;
  onEventClick: (e: CalendarEvent) => void;
  onTaskClick: (t: Task) => void;
}) {
  const weeks = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn });
    const days = eachDayOfInterval({ start, end });
    const out: Date[][] = [];
    for (let i = 0; i < days.length; i += 7) out.push(days.slice(i, i + 7));
    return out;
  }, [cursor, weekStartsOn]);

  const dayNames = useMemo(() => {
    const base = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return weekStartsOn === 1 ? [...base.slice(1), base[0]] : base;
  }, [weekStartsOn]);

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-bg-elevated/30">
      <div className="grid grid-cols-7 border-b border-line-subtle bg-bg-elevated/50">
        {dayNames.map((d) => (
          <div
            key={d}
            className="py-2 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary"
          >
            {d}
          </div>
        ))}
      </div>

      {weeks.map((week, wi) => (
        <div key={wi} className="grid grid-cols-7 border-b border-line-subtle last:border-b-0">
          {week.map((day) => {
            const dayISO = iso(day);
            const dayEvents = (eventsByDate.get(dayISO) ?? [])
              .slice()
              .sort((a, b) => a.start - b.start);
            const dayTasks = tasksByDate.get(dayISO) ?? [];
            const inMonth = isSameMonth(day, cursor);
            const selected = isSameDay(day, cursor);
            const items = [...dayEvents.map((e) => ({ kind: "event" as const, e })), ...dayTasks.map((t) => ({ kind: "task" as const, t }))];
            const shown = items.slice(0, 3);
            const extra = items.length - shown.length;
            return (
              <div
                key={dayISO}
                onClick={() => onDayClick(day)}
                onDoubleClick={() => onDayDoubleClick(day)}
                className={`group relative flex min-h-[110px] cursor-pointer flex-col gap-1 border-r border-line-subtle p-1.5 transition last:border-r-0 ${
                  inMonth ? "" : "bg-bg-base/30 opacity-50"
                } ${selected ? "ring-1 ring-inset ring-accent/40" : ""} hover:bg-bg-hover/30`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] ${
                      isToday(day)
                        ? "rounded-full bg-accent px-1.5 py-0.5 font-mono font-bold text-white"
                        : inMonth
                        ? "text-ink-secondary"
                        : "text-ink-muted"
                    }`}
                  >
                    {format(day, "d")}
                  </span>
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      onNewClick(day);
                    }}
                    className="text-ink-muted opacity-0 hover:text-accent group-hover:opacity-100"
                  >
                    <Plus className="h-3 w-3" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-0.5 overflow-hidden">
                  {shown.map((item) =>
                    item.kind === "event" ? (
                      <button
                        key={item.e.id}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onEventClick(item.e);
                        }}
                        className="flex items-center gap-1 truncate rounded px-1 py-0.5 text-left text-[10px] text-ink-secondary hover:bg-bg-hover"
                      >
                        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${EVENT_DOT[item.e.color]}`} />
                        <span className="font-mono text-[9px] text-ink-tertiary">
                          {minutesToHHMM(item.e.start)}
                        </span>
                        <span className="truncate">{item.e.title}</span>
                      </button>
                    ) : (
                      <button
                        key={item.t.id}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onTaskClick(item.t);
                        }}
                        className={`truncate rounded border px-1.5 py-0.5 text-left text-[10px] ${
                          KIND_TONE[item.t.kind]
                        } ${item.t.status === "Completed" ? "line-through opacity-60" : ""}`}
                      >
                        {item.t.title}
                      </button>
                    )
                  )}
                  {extra > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoreClick(day);
                      }}
                      className="text-left text-[10px] text-ink-muted hover:text-ink-secondary"
                    >
                      +{extra} more
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ---------------- Year grid ---------------- */

function YearGrid({
  cursor,
  weekStartsOn,
  busyDates,
  onDayClick,
  onMonthClick,
}: {
  cursor: Date;
  weekStartsOn: 0 | 1;
  busyDates: Set<string>;
  onDayClick: (d: Date) => void;
  onMonthClick: (d: Date) => void;
}) {
  const months = useMemo(() => {
    const start = startOfYear(cursor);
    return Array.from({ length: 12 }, (_, i) => addMonths(start, i));
  }, [cursor]);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {months.map((month) => (
        <div key={month.toISOString()} className="rounded-xl border border-line bg-bg-elevated/30 p-3">
          <button
            onClick={() => onMonthClick(month)}
            className="mb-2 text-sm font-medium text-ink-primary hover:text-accent"
          >
            {format(month, "MMMM")}
          </button>
          <MiniMonth
            month={month}
            weekStartsOn={weekStartsOn}
            busyDates={busyDates}
            selected={cursor}
            onSelect={onDayClick}
          />
        </div>
      ))}
    </div>
  );
}

/* ---------------- Mini calendar ---------------- */

function MiniMonth({
  month,
  weekStartsOn,
  busyDates,
  selected,
  onSelect,
}: {
  month: Date;
  weekStartsOn: 0 | 1;
  busyDates: Set<string>;
  selected?: Date;
  onSelect: (d: Date) => void;
}) {
  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(startOfMonth(month), { weekStartsOn }),
        end: endOfWeek(endOfMonth(month), { weekStartsOn }),
      }),
    [month, weekStartsOn]
  );

  const dayLetters = useMemo(() => {
    const base = ["S", "M", "T", "W", "T", "F", "S"];
    return weekStartsOn === 1 ? [...base.slice(1), base[0]] : base;
  }, [weekStartsOn]);

  return (
    <div className="grid grid-cols-7 gap-y-0.5 text-center">
      {dayLetters.map((d, i) => (
        <div key={i} className="font-mono text-[9px] text-ink-muted">
          {d}
        </div>
      ))}
      {days.map((day) => {
        const inMonth = isSameMonth(day, month);
        const today = isToday(day);
        const isSelected = selected && isSameDay(day, selected);
        const busy = busyDates.has(iso(day));
        return (
          <button
            key={day.toISOString()}
            onClick={() => onSelect(day)}
            className={`relative mx-auto grid h-6 w-6 place-items-center rounded-full text-[10px] transition ${
              today
                ? "bg-accent font-bold text-white"
                : isSelected
                ? "bg-bg-hover text-ink-primary ring-1 ring-accent/50"
                : inMonth
                ? "text-ink-secondary hover:bg-bg-hover"
                : "text-ink-muted/50 hover:bg-bg-hover"
            }`}
          >
            {format(day, "d")}
            {busy && !today && (
              <span className="absolute bottom-0 h-1 w-1 rounded-full bg-accent/70" />
            )}
          </button>
        );
      })}
    </div>
  );
}

function MiniCalendar({
  cursor,
  weekStartsOn,
  busyDates,
  onSelect,
}: {
  cursor: Date;
  weekStartsOn: 0 | 1;
  busyDates: Set<string>;
  onSelect: (d: Date) => void;
}) {
  const [month, setMonth] = useState(startOfMonth(cursor));

  // Follow the main cursor when it moves to a different month.
  useEffect(() => {
    setMonth(startOfMonth(cursor));
  }, [cursor]);

  return (
    <div className="rounded-xl border border-line bg-bg-elevated/30 p-3">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-xs font-medium text-ink-primary">{format(month, "MMMM yyyy")}</div>
        <div className="flex gap-1">
          <button
            onClick={() => setMonth((m) => addMonths(m, -1))}
            className="grid h-6 w-6 place-items-center rounded text-ink-tertiary hover:bg-bg-hover hover:text-ink-primary"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setMonth((m) => addMonths(m, 1))}
            className="grid h-6 w-6 place-items-center rounded text-ink-tertiary hover:bg-bg-hover hover:text-ink-primary"
            aria-label="Next month"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <MiniMonth
        month={month}
        weekStartsOn={weekStartsOn}
        busyDates={busyDates}
        selected={cursor}
        onSelect={onSelect}
      />
    </div>
  );
}

/* ---------------- Selected day agenda ---------------- */

function UpcomingList({
  date,
  events,
  tasks,
  onEventClick,
  onTaskClick,
}: {
  date: string;
  events: CalendarEvent[];
  tasks: Task[];
  onEventClick: (e: CalendarEvent) => void;
  onTaskClick: (t: Task) => void;
}) {
  const sorted = events.slice().sort((a, b) => a.start - b.start);
  return (
    <div className="mt-4 rounded-xl border border-line bg-bg-elevated/30 p-3">
      <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary">
        {format(parseISO(date), "EEE, MMM d")}
      </div>
      {sorted.length === 0 && tasks.length === 0 ? (
        <div className="py-3 text-center text-[11px] text-ink-muted">Nothing scheduled.</div>
      ) : (
        <div className="grid gap-1">
          {sorted.map((e) => (
            <button
              key={e.id}
              onClick={() => onEventClick(e)}
              className="flex items-center gap-2 rounded-md px-1.5 py-1 text-left text-[11px] text-ink-secondary hover:bg-bg-hover"
            >
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${EVENT_DOT[e.color]}`} />
              <span className="font-mono text-[9px] text-ink-tertiary">
                {minutesToHHMM(e.start)}
              </span>
              <span className="truncate">{e.title}</span>
            </button>
          ))}
          {tasks.map((t) => (
            <button
              key={t.id}
              onClick={() => onTaskClick(t)}
              className={`truncate rounded border px-1.5 py-1 text-left text-[10px] ${KIND_TONE[t.kind]} ${
                t.status === "Completed" ? "line-through opacity-60" : ""
              }`}
            >
              {t.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
