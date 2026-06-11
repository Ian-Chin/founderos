import type { AppState, Settings, Task } from "@/types";
import { today } from "./date";

const KEY = "founderos:v2";

const defaultSettings: Settings = {
  name: "Ian",
  email: "iancjsheng@gmail.com",
  startOfWeek: 1,
};

function seed(): AppState {
  const td = today();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tISO = tomorrow.toISOString().slice(0, 10);
  const now = Date.now();

  return {
    settings: defaultSettings,
    xp: 120,
    tasks: [
      { id: "t1", kind: "todo", title: "Buy groceries", dueDate: td, status: "Pending", priority: "Low", createdAt: now },
      { id: "t2", kind: "todo", title: "Reply to landlord", dueDate: tISO, status: "Pending", priority: "Medium", createdAt: now },
      { id: "t3", kind: "work", title: "Reconcile invoices Q2", dueDate: td, status: "Pending", priority: "High", createdAt: now },
      { id: "t4", kind: "work", title: "Reply to manager email", dueDate: td, status: "Completed", priority: "Medium", createdAt: now - 86_400_000, completedAt: now },
      { id: "t5", kind: "assignment", title: "Calculus Problem Set 7", dueDate: td, status: "Pending", priority: "High", createdAt: now },
      { id: "t6", kind: "assignment", title: "Marketing Presentation", dueDate: tISO, status: "Pending", priority: "Critical", createdAt: now },
    ],
    files: [
      { id: "f1", parentId: null, type: "folder", name: "Calculus II", createdAt: now, updatedAt: now },
      { id: "f2", parentId: null, type: "folder", name: "Marketing 301", createdAt: now, updatedAt: now },
      { id: "f3", parentId: "f1", type: "file", name: "Problem Set 7 notes.md", content: "# PS7\n\n- Integrate by parts on Q3\n- Check convergence on Q5", createdAt: now, updatedAt: now },
    ],
    events: [
      { id: "e1", title: "Deep work block", date: td, start: 9 * 60, end: 11 * 60, color: "accent", createdAt: now },
      { id: "e2", title: "Standup", date: td, start: 13 * 60, end: 13 * 60 + 30, color: "warn", createdAt: now },
      { id: "e3", title: "Gym", date: tISO, start: 18 * 60, end: 19 * 60, color: "success", createdAt: now },
    ],
    version: 3,
  };
}

type AnyState = Partial<AppState> & { version?: number };

function migrate(parsed: AnyState): AppState | null {
  if (parsed.version === 3) return parsed as AppState;
  if (parsed.version === 2) {
    // v2 -> v3: add file system + timed events
    return {
      settings: { ...defaultSettings, ...parsed.settings },
      tasks: parsed.tasks ?? [],
      files: [],
      events: [],
      xp: parsed.xp ?? 0,
      version: 3,
    };
  }
  return null;
}

export function load(): AppState {
  if (typeof window === "undefined") return seed();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = seed();
      localStorage.setItem(KEY, JSON.stringify(s));
      return s;
    }
    const migrated = migrate(JSON.parse(raw) as AnyState);
    if (!migrated) {
      const s = seed();
      localStorage.setItem(KEY, JSON.stringify(s));
      return s;
    }
    return migrated;
  } catch {
    return seed();
  }
}

export function save(state: AppState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Quota exceeded (usually a large uploaded file). Keep the app alive.
    console.warn("FounderOS: failed to persist state (storage quota?)");
  }
}

export function reset() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
}

export function emptyTask(kind: Task["kind"], dueDate: string): Omit<Task, "id" | "createdAt"> {
  return {
    kind,
    title: "",
    dueDate,
    status: "Pending",
    priority: "Medium",
  };
}
