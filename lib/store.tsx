"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AppState, CalendarEvent, FileNode, Settings, Task } from "@/types";
import { XP_PER_PRIORITY } from "@/types";
import { deleteFileData, readFileData, writeFileData } from "./storage";

interface StoreCtx {
  state: AppState;
  ready: boolean;
  addTask: (item: Omit<Task, "id" | "createdAt">) => Promise<void>;
  updateTask: (id: string, patch: Partial<Task>) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  addFile: (item: Omit<FileNode, "id" | "createdAt" | "updatedAt">) => Promise<string | null>;
  updateFile: (id: string, patch: Partial<FileNode>) => Promise<void>;
  removeFile: (id: string) => Promise<void>;
  addEvent: (item: Omit<CalendarEvent, "id" | "createdAt">) => Promise<void>;
  updateEvent: (id: string, patch: Partial<CalendarEvent>) => Promise<void>;
  removeEvent: (id: string) => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  resetXP: () => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<StoreCtx | null>(null);

const EMPTY: AppState = {
  settings: { name: "", startOfWeek: 1 },
  tasks: [],
  files: [],
  events: [],
  xp: 0,
  activeDays: [],
  version: 3,
};

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

// Streak "active days" persist on-device, independent of the task list — so
// completing a task earns the day permanently and deleting that task later
// never erases the streak it gave.
const ACTIVE_DAYS_KEY = "founderos:activedays";
function loadActiveDays(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ACTIVE_DAYS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}
function saveActiveDays(days: string[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ACTIVE_DAYS_KEY, JSON.stringify(days));
  } catch {
    /* quota */
  }
}

// Avatar/banner data URLs don't fit in Notion fields — keep them per-device.
const LOCAL_MEDIA_KEY = "founderos:media";
function loadLocalMedia(): { avatarUrl?: string; bannerUrl?: string } {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LOCAL_MEDIA_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}
function saveLocalMedia(m: { avatarUrl?: string; bannerUrl?: string }) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_MEDIA_KEY, JSON.stringify(m));
  } catch {
    /* quota */
  }
}

// Full-state cache so reloads hydrate instantly while Notion is being revalidated.
const STATE_CACHE_KEY = "founderos:cache:v1";
function loadStateCache(): AppState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STATE_CACHE_KEY);
    return raw ? (JSON.parse(raw) as AppState) : null;
  } catch {
    return null;
  }
}
function saveStateCache(s: AppState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STATE_CACHE_KEY, JSON.stringify(s));
  } catch {
    /* quota — usually a huge banner data URL; ignore */
  }
}

function shallowSerialEqual(a: AppState, b: AppState): boolean {
  // Quick path: if both are wrapping the same data, JSON serialization will match.
  // Cheap enough at this scale; bail to false on any exception (e.g., circular).
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

async function jget<T>(path: string): Promise<T> {
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) throw new Error(await res.text());
  return (await res.json()) as T;
}
async function jsend<T>(path: string, method: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(await res.text());
  return (await res.json()) as T;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [user, tasks, events, files] = await Promise.all([
        jget<Settings & { xp: number }>("/api/db/users"),
        jget<Task[]>("/api/db/tasks"),
        jget<CalendarEvent[]>("/api/db/events"),
        jget<FileNode[]>("/api/db/files"),
      ]);
      const media = loadLocalMedia();
      const settings: Settings = {
        ...user,
        avatarUrl: media.avatarUrl ?? user.avatarUrl,
        bannerUrl: media.bannerUrl ?? user.bannerUrl,
      };
      const fileData = readFileData();
      const hydratedFiles = files.map((f) =>
        fileData[f.id] ? { ...f, dataUrl: fileData[f.id] } : f
      );
      // Seed active days from any historical completed tasks the first time,
      // then persist the merged set so it survives task deletions going forward.
      const taskDays = tasks
        .filter((t) => t.status === "Completed" && t.completedAt)
        .map((t) => new Date(t.completedAt!).toISOString().slice(0, 10));
      const activeDays = Array.from(new Set([...loadActiveDays(), ...taskDays]));
      saveActiveDays(activeDays);
      const next: AppState = {
        settings,
        tasks,
        events,
        files: hydratedFiles,
        xp: user.xp ?? 0,
        activeDays,
        version: 3,
      };
      // Skip the swap when the network result matches what we already showed.
      // Prevents needless re-renders and keeps interactive UI (modals, cropper) stable.
      setState((prev) => (prev && shallowSerialEqual(prev, next) ? prev : next));
    } catch (e) {
      console.error("FounderOS: failed to load from Notion", e);
      setState((prev) => prev ?? EMPTY);
    }
  }, []);

  // Hydrate from cache immediately so the UI paints with real data without waiting on Notion.
  // Then revalidate from the network in the background and only swap state in if it changed.
  useEffect(() => {
    const cached = loadStateCache();
    if (cached && cached.version === 3) {
      const media = loadLocalMedia();
      const fileData = readFileData();
      setState({
        ...cached,
        settings: {
          ...cached.settings,
          avatarUrl: media.avatarUrl ?? cached.settings.avatarUrl,
          bannerUrl: media.bannerUrl ?? cached.settings.bannerUrl,
        },
        activeDays: cached.activeDays ?? loadActiveDays(),
        files: cached.files.map((f) =>
          fileData[f.id] ? { ...f, dataUrl: fileData[f.id] } : f
        ),
      });
    }
    refresh();
  }, [refresh]);

  // Mirror every state change into localStorage so the next reload is instant.
  useEffect(() => {
    if (state) saveStateCache(state);
  }, [state]);

  // ----- Tasks -----

  const addTask: StoreCtx["addTask"] = async (item) => {
    const created = await jsend<Task>("/api/db/tasks", "POST", item);
    setState((s) => (s ? { ...s, tasks: [created, ...s.tasks] } : s));
  };

  const updateTask: StoreCtx["updateTask"] = async (id, patch) => {
    setState((s) =>
      s ? { ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) } : s
    );
    await jsend("/api/db/tasks", "PATCH", { id, patch });
  };

  const removeTask: StoreCtx["removeTask"] = async (id) => {
    setState((s) => (s ? { ...s, tasks: s.tasks.filter((t) => t.id !== id) } : s));
    await jsend("/api/db/tasks", "DELETE", { id });
  };

  const toggleTask: StoreCtx["toggleTask"] = async (id) => {
    const cur = state?.tasks.find((t) => t.id === id);
    if (!cur) return;
    const becomingComplete = cur.status !== "Completed";
    const delta = becomingComplete
      ? XP_PER_PRIORITY[cur.priority]
      : -XP_PER_PRIORITY[cur.priority];
    const completedAt = becomingComplete ? Date.now() : undefined;

    // Record today as an active day. Days are only ever added, never removed,
    // so the streak is immune to un-completing or deleting the task afterward.
    let nextActiveDays: string[] | null = null;
    if (becomingComplete) {
      const today = todayISO();
      const existing = loadActiveDays();
      if (!existing.includes(today)) {
        nextActiveDays = [...existing, today];
        saveActiveDays(nextActiveDays);
      }
    }

    setState((s) =>
      s
        ? {
            ...s,
            xp: Math.max(0, s.xp + delta),
            activeDays: nextActiveDays ?? s.activeDays,
            tasks: s.tasks.map((t) =>
              t.id === id
                ? { ...t, status: becomingComplete ? "Completed" : "Pending", completedAt }
                : t
            ),
          }
        : s
    );
    await Promise.all([
      jsend("/api/db/tasks", "PATCH", {
        id,
        patch: { status: becomingComplete ? "Completed" : "Pending", completedAt: completedAt ?? null },
      }),
      jsend("/api/db/users", "PATCH", { xp: Math.max(0, (state?.xp ?? 0) + delta) }),
    ]);
  };

  // ----- Events -----

  const addEvent: StoreCtx["addEvent"] = async (item) => {
    const created = await jsend<CalendarEvent>("/api/db/events", "POST", item);
    setState((s) => (s ? { ...s, events: [...s.events, created] } : s));
  };

  const updateEvent: StoreCtx["updateEvent"] = async (id, patch) => {
    setState((s) =>
      s ? { ...s, events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)) } : s
    );
    await jsend("/api/db/events", "PATCH", { id, patch });
  };

  const removeEvent: StoreCtx["removeEvent"] = async (id) => {
    setState((s) => (s ? { ...s, events: s.events.filter((e) => e.id !== id) } : s));
    await jsend("/api/db/events", "DELETE", { id });
  };

  // ----- Files -----

  const addFile: StoreCtx["addFile"] = async (item) => {
    try {
      // Send metadata to Notion; dataUrl (binary) is side-channeled locally.
      const { dataUrl, ...meta } = item;
      const created = await jsend<FileNode>("/api/db/files", "POST", meta);
      if (dataUrl) writeFileData(created.id, dataUrl);
      const full = dataUrl ? { ...created, dataUrl } : created;
      setState((s) => (s ? { ...s, files: [...s.files, full] } : s));
      return created.id;
    } catch {
      return null;
    }
  };

  const updateFile: StoreCtx["updateFile"] = async (id, patch) => {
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
    await jsend("/api/db/files", "PATCH", { id, patch });
  };

  // Removing a folder removes everything inside it too. Children are archived in Notion.
  const removeFile: StoreCtx["removeFile"] = async (id) => {
    const doomed = new Set<string>([id]);
    if (state) {
      let grew = true;
      while (grew) {
        grew = false;
        for (const f of state.files) {
          if (f.parentId && doomed.has(f.parentId) && !doomed.has(f.id)) {
            doomed.add(f.id);
            grew = true;
          }
        }
      }
    }
    setState((s) => (s ? { ...s, files: s.files.filter((f) => !doomed.has(f.id)) } : s));
    for (const d of doomed) deleteFileData(d);
    await Promise.all(
      [...doomed].map((d) => jsend("/api/db/files", "DELETE", { id: d }))
    );
  };

  // ----- Settings -----

  const updateSettings: StoreCtx["updateSettings"] = async (patch) => {
    setState((s) => (s ? { ...s, settings: { ...s.settings, ...patch } } : s));

    // Avatar/banner data URLs — store locally only.
    const media = loadLocalMedia();
    if (patch.avatarUrl !== undefined) {
      if (patch.avatarUrl?.startsWith("data:")) media.avatarUrl = patch.avatarUrl;
      else delete media.avatarUrl;
    }
    if (patch.bannerUrl !== undefined) {
      if (patch.bannerUrl?.startsWith("data:")) media.bannerUrl = patch.bannerUrl;
      else delete media.bannerUrl;
    }
    saveLocalMedia(media);

    // Only sync non-binary fields to Notion.
    const remote: Partial<Settings> = {};
    if (patch.name !== undefined) remote.name = patch.name;
    if (patch.email !== undefined) remote.email = patch.email;
    if (patch.startOfWeek !== undefined) remote.startOfWeek = patch.startOfWeek;
    if (patch.birthday !== undefined) remote.birthday = patch.birthday;
    if (patch.school !== undefined) remote.school = patch.school;
    if (patch.note !== undefined) remote.note = patch.note;
    if (patch.avatarUrl !== undefined && !patch.avatarUrl?.startsWith("data:"))
      remote.avatarUrl = patch.avatarUrl;
    if (patch.bannerUrl !== undefined && !patch.bannerUrl?.startsWith("data:"))
      remote.bannerUrl = patch.bannerUrl;
    if (Object.keys(remote).length > 0) {
      await jsend("/api/db/users", "PATCH", remote);
    }
  };

  const resetXP: StoreCtx["resetXP"] = async () => {
    setState((s) => (s ? { ...s, xp: 0 } : s));
    await jsend("/api/db/users", "PATCH", { xp: 0 });
  };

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
      refresh,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state, refresh]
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
    const days = new Set(state.activeDays ?? []);
    const cursor = new Date();
    // Grace for today: an unfinished today doesn't break a run that's still
    // alive from yesterday — the streak only resets after a full missed day.
    if (!days.has(cursor.toISOString().slice(0, 10))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    let streak = 0;
    while (days.has(cursor.toISOString().slice(0, 10))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }, [state.activeDays]);
}
