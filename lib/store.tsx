"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AppState, CalendarEvent, FileNode, Settings, Task } from "@/types";
import { XP_PER_PRIORITY } from "@/types";
import { load, save } from "./storage";

interface StoreCtx {
  state: AppState;
  ready: boolean;
  addTask: (item: Omit<Task, "id" | "createdAt">) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  removeTask: (id: string) => void;
  toggleTask: (id: string) => void;
  addFile: (item: Omit<FileNode, "id" | "createdAt" | "updatedAt">) => string;
  updateFile: (id: string, patch: Partial<FileNode>) => void;
  removeFile: (id: string) => void;
  addEvent: (item: Omit<CalendarEvent, "id" | "createdAt">) => void;
  updateEvent: (id: string, patch: Partial<CalendarEvent>) => void;
  removeEvent: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetXP: () => void;
}

const Ctx = createContext<StoreCtx | null>(null);

const EMPTY: AppState = {
  settings: { name: "", startOfWeek: 1 },
  tasks: [],
  files: [],
  events: [],
  xp: 0,
  version: 3,
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    setState(load());
  }, []);

  useEffect(() => {
    if (state) save(state);
  }, [state]);

  const addTask: StoreCtx["addTask"] = (item) =>
    setState((s) =>
      s
        ? {
            ...s,
            tasks: [
              { ...item, id: crypto.randomUUID(), createdAt: Date.now() },
              ...s.tasks,
            ],
          }
        : s
    );

  const updateTask: StoreCtx["updateTask"] = (id, patch) =>
    setState((s) =>
      s
        ? {
            ...s,
            tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
          }
        : s
    );

  const removeTask: StoreCtx["removeTask"] = (id) =>
    setState((s) =>
      s ? { ...s, tasks: s.tasks.filter((t) => t.id !== id) } : s
    );

  const toggleTask: StoreCtx["toggleTask"] = (id) =>
    setState((s) => {
      if (!s) return s;
      const t = s.tasks.find((x) => x.id === id);
      if (!t) return s;
      const becomingComplete = t.status !== "Completed";
      const xpDelta = becomingComplete
        ? XP_PER_PRIORITY[t.priority]
        : -XP_PER_PRIORITY[t.priority];
      return {
        ...s,
        xp: Math.max(0, s.xp + xpDelta),
        tasks: s.tasks.map((x) =>
          x.id === id
            ? {
                ...x,
                status: becomingComplete ? "Completed" : "Pending",
                completedAt: becomingComplete ? Date.now() : undefined,
              }
            : x
        ),
      };
    });

  const addFile: StoreCtx["addFile"] = (item) => {
    const id = crypto.randomUUID();
    const now = Date.now();
    setState((s) =>
      s
        ? { ...s, files: [...s.files, { ...item, id, createdAt: now, updatedAt: now }] }
        : s
    );
    return id;
  };

  const updateFile: StoreCtx["updateFile"] = (id, patch) =>
    setState((s) =>
      s
        ? {
            ...s,
            files: s.files.map((f) =>
              f.id === id ? { ...f, ...patch, updatedAt: Date.now() } : f
            ),
          }
        : s
    );

  // Removing a folder removes everything inside it too.
  const removeFile: StoreCtx["removeFile"] = (id) =>
    setState((s) => {
      if (!s) return s;
      const doomed = new Set<string>([id]);
      let grew = true;
      while (grew) {
        grew = false;
        for (const f of s.files) {
          if (f.parentId && doomed.has(f.parentId) && !doomed.has(f.id)) {
            doomed.add(f.id);
            grew = true;
          }
        }
      }
      return { ...s, files: s.files.filter((f) => !doomed.has(f.id)) };
    });

  const addEvent: StoreCtx["addEvent"] = (item) =>
    setState((s) =>
      s
        ? {
            ...s,
            events: [
              ...s.events,
              { ...item, id: crypto.randomUUID(), createdAt: Date.now() },
            ],
          }
        : s
    );

  const updateEvent: StoreCtx["updateEvent"] = (id, patch) =>
    setState((s) =>
      s
        ? {
            ...s,
            events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
          }
        : s
    );

  const removeEvent: StoreCtx["removeEvent"] = (id) =>
    setState((s) =>
      s ? { ...s, events: s.events.filter((e) => e.id !== id) } : s
    );

  const updateSettings: StoreCtx["updateSettings"] = (patch) =>
    setState((s) =>
      s ? { ...s, settings: { ...s.settings, ...patch } } : s
    );

  const resetXP: StoreCtx["resetXP"] = () =>
    setState((s) => (s ? { ...s, xp: 0 } : s));

  const value = useMemo<StoreCtx>(
    () => ({
      state: state ?? EMPTY,
      ready: state !== null,
      addTask,
      updateTask,
      removeTask,
      toggleTask,
      addFile,
      updateFile,
      removeFile,
      addEvent,
      updateEvent,
      removeEvent,
      updateSettings,
      resetXP,
    }),
    [state]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}

export function useStreak(): number {
  const { state } = useStore();
  return useMemo(() => {
    const days = new Set(
      state.tasks
        .filter((t) => t.status === "Completed" && t.completedAt)
        .map((t) => new Date(t.completedAt!).toISOString().slice(0, 10))
    );
    let streak = 0;
    const cursor = new Date();
    while (true) {
      const iso = cursor.toISOString().slice(0, 10);
      if (days.has(iso)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [state.tasks]);
}
