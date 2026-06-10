"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  AppState,
  DailyEntry,
  ISODate,
  SchoolItem,
  Settings,
  WorkItem,
} from "@/types";
import { emptyDay, load, save } from "./storage";
import { today } from "./date";

interface StoreCtx {
  state: AppState;
  ready: boolean;
  getDay: (date: ISODate) => DailyEntry;
  updateDay: (date: ISODate, patch: Partial<DailyEntry>) => void;
  addWork: (item: Omit<WorkItem, "id" | "createdAt">) => void;
  updateWork: (id: string, patch: Partial<WorkItem>) => void;
  removeWork: (id: string) => void;
  addSchool: (item: Omit<SchoolItem, "id" | "createdAt">) => void;
  updateSchool: (id: string, patch: Partial<SchoolItem>) => void;
  removeSchool: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
}

const Ctx = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    setState(load());
  }, []);

  useEffect(() => {
    if (state) save(state);
  }, [state]);

  const getDay = useCallback(
    (date: ISODate): DailyEntry => state?.daily[date] ?? emptyDay(date),
    [state]
  );

  const updateDay = useCallback((date: ISODate, patch: Partial<DailyEntry>) => {
    setState((s) => {
      if (!s) return s;
      const existing = s.daily[date] ?? emptyDay(date);
      return {
        ...s,
        daily: { ...s.daily, [date]: { ...existing, ...patch, date } },
      };
    });
  }, []);

  const addWork: StoreCtx["addWork"] = (item) =>
    setState((s) =>
      s
        ? {
            ...s,
            work: [
              { ...item, id: crypto.randomUUID(), createdAt: Date.now() },
              ...s.work,
            ],
          }
        : s
    );

  const updateWork: StoreCtx["updateWork"] = (id, patch) =>
    setState((s) =>
      s
        ? { ...s, work: s.work.map((w) => (w.id === id ? { ...w, ...patch } : w)) }
        : s
    );

  const removeWork: StoreCtx["removeWork"] = (id) =>
    setState((s) => (s ? { ...s, work: s.work.filter((w) => w.id !== id) } : s));

  const addSchool: StoreCtx["addSchool"] = (item) =>
    setState((s) =>
      s
        ? {
            ...s,
            school: [
              { ...item, id: crypto.randomUUID(), createdAt: Date.now() },
              ...s.school,
            ],
          }
        : s
    );

  const updateSchool: StoreCtx["updateSchool"] = (id, patch) =>
    setState((s) =>
      s
        ? {
            ...s,
            school: s.school.map((w) => (w.id === id ? { ...w, ...patch } : w)),
          }
        : s
    );

  const removeSchool: StoreCtx["removeSchool"] = (id) =>
    setState((s) => (s ? { ...s, school: s.school.filter((w) => w.id !== id) } : s));

  const updateSettings: StoreCtx["updateSettings"] = (patch) =>
    setState((s) => (s ? { ...s, settings: { ...s.settings, ...patch } } : s));

  const value = useMemo<StoreCtx | null>(
    () =>
      state
        ? {
            state,
            ready: true,
            getDay,
            updateDay,
            addWork,
            updateWork,
            removeWork,
            addSchool,
            updateSchool,
            removeSchool,
            updateSettings,
          }
        : null,
    [state, getDay, updateDay]
  );

  if (!value) {
    return (
      <Ctx.Provider
        value={{
          state: { settings: {} as Settings, daily: {}, work: [], school: [], version: 1 },
          ready: false,
          getDay: (d) => emptyDay(d),
          updateDay: () => {},
          addWork: () => {},
          updateWork: () => {},
          removeWork: () => {},
          addSchool: () => {},
          updateSchool: () => {},
          removeSchool: () => {},
          updateSettings: () => {},
        }}
      >
        {children}
      </Ctx.Provider>
    );
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}

export function useToday() {
  const s = useStore();
  return { ...s, todayDate: today(), todayEntry: s.getDay(today()) };
}
