import type { DailyEntry } from "@/types";

export interface ScoreBreakdown {
  sleep: number;
  workout: number;
  hydration: number;
  school: number;
  work: number;
  startup: number;
  discipline: number;
  total: number;
  max: number;
  label: "Poor" | "Average" | "Good" | "Excellent" | "—";
  percent: number;
}

export const MAX_SCORE = 8;

export function scoreDay(d?: DailyEntry): ScoreBreakdown {
  if (!d) {
    return {
      sleep: 0, workout: 0, hydration: 0, school: 0, work: 0, startup: 0,
      discipline: 0, total: 0, max: MAX_SCORE, label: "—", percent: 0,
    };
  }
  const sleep = d.sleepBeforeTarget ? 1 : 0;
  const workout = d.workout && d.workout !== "None" ? 1 : 0;
  const hydration = d.hydration ? 1 : 0;
  const school = d.schoolTaskDone ? 1 : 0;
  const work = d.workTaskDone ? 1 : 0;
  const startup = d.startupActions.length > 0 ? 2 : 0;
  const discipline = d.noPhoneInBed ? 1 : 0;
  const total = sleep + workout + hydration + school + work + startup + discipline;
  const percent = Math.round((total / MAX_SCORE) * 100);
  const label =
    total >= 8 ? "Excellent" : total >= 6 ? "Good" : total >= 4 ? "Average" : "Poor";
  return { sleep, workout, hydration, school, work, startup, discipline, total, max: MAX_SCORE, label, percent };
}

export function labelColor(label: ScoreBreakdown["label"]) {
  switch (label) {
    case "Excellent": return "text-success";
    case "Good": return "text-accent";
    case "Average": return "text-warn";
    case "Poor": return "text-danger";
    default: return "text-ink-tertiary";
  }
}
