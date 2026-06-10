import type { AppState, DailyEntry, ISODate, Settings } from "@/types";
import { today, lastNDays } from "./date";

const KEY = "founderos:v1";

const defaultSettings: Settings = {
  name: "Ian",
  startupName: "iunami",
  sleepTargetTime: "23:30",
  hydrationTargetMl: 2500,
  reducedMotion: false,
};

export function emptyDay(date: ISODate): DailyEntry {
  return {
    date,
    sleepBeforeTarget: false,
    workout: "None",
    hydration: false,
    schoolTaskDone: false,
    workTaskDone: false,
    startupActions: [],
    noPhoneInBed: false,
    phoneInBed: false,
    reels: null,
    gamingMinutes: 0,
  };
}

function seed(): AppState {
  const days = lastNDays(14);
  const daily: Record<ISODate, DailyEntry> = {};
  days.forEach((d, i) => {
    const variance = (i * 37) % 8;
    daily[d] = {
      ...emptyDay(d),
      sleepTime: `2${(2 + (i % 3))}:${i % 2 ? "00" : "30"}`,
      wakeTime: `0${6 + (i % 2)}:${i % 2 ? "30" : "15"}`,
      hoursSlept: 6 + (variance % 3),
      sleepBeforeTarget: variance % 3 !== 0,
      workout: (["Gym", "Run", "Badminton", "None", "Home Workout", "Walk"] as const)[
        i % 6
      ],
      hydration: variance % 4 !== 0,
      schoolTaskDone: variance % 2 === 0,
      workTaskDone: variance % 3 !== 0,
      startupActions: variance % 2 === 0 ? ["Feature shipped"] : [],
      noPhoneInBed: variance % 5 !== 0,
      phoneInBed: variance % 5 === 0,
      reels: (["0-30", "30-60", "0-30", "1-2"] as const)[i % 4],
      gamingMinutes: variance * 5,
    };
  });
  return {
    settings: defaultSettings,
    daily,
    work: [
      { id: "w1", title: "Reconcile invoices Q2", status: "Pending", createdAt: Date.now() },
      { id: "w2", title: "Reply to manager email", status: "Completed", bossFollowUp: true, createdAt: Date.now() },
    ],
    school: [
      { id: "s1", title: "Calculus Problem Set 7", kind: "Assignment", priority: "High", dueDate: today(), status: "Pending", createdAt: Date.now() },
      { id: "s2", title: "Marketing Presentation", kind: "Presentation", priority: "Critical", dueDate: lastNDays(1)[0], status: "Pending", createdAt: Date.now() },
    ],
    version: 1,
  };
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
    return JSON.parse(raw) as AppState;
  } catch {
    return seed();
  }
}

export function save(state: AppState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function reset() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
}
