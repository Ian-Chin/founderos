import {
  format,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  subDays,
  parseISO,
  isToday,
  differenceInMinutes,
} from "date-fns";
import type { ISODate } from "@/types";

export const today = (): ISODate => format(new Date(), "yyyy-MM-dd");
export const toISO = (d: Date): ISODate => format(d, "yyyy-MM-dd");

export function lastNDays(n: number): ISODate[] {
  const end = new Date();
  return Array.from({ length: n }, (_, i) => toISO(subDays(end, n - 1 - i)));
}

export function thisWeek(): ISODate[] {
  const start = startOfWeek(new Date(), { weekStartsOn: 1 });
  const end = endOfWeek(new Date(), { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end }).map(toISO);
}

export function prettyDate(iso: ISODate) {
  const d = parseISO(iso);
  return isToday(d) ? "Today" : format(d, "EEE, MMM d");
}

export function shortDay(iso: ISODate) {
  return format(parseISO(iso), "EEE");
}

export function greeting(name: string) {
  const h = new Date().getHours();
  if (h < 5) return `Still up, ${name}`;
  if (h < 12) return `Good Morning, ${name}`;
  if (h < 17) return `Good Afternoon, ${name}`;
  return `Good Evening, ${name}`;
}

export function hoursBetween(sleep?: string, wake?: string): number | undefined {
  if (!sleep || !wake) return undefined;
  const [sh, sm] = sleep.split(":").map(Number);
  const [wh, wm] = wake.split(":").map(Number);
  const a = new Date();
  a.setHours(sh, sm, 0, 0);
  const b = new Date();
  b.setHours(wh, wm, 0, 0);
  if (b <= a) b.setDate(b.getDate() + 1);
  return Math.round((differenceInMinutes(b, a) / 60) * 10) / 10;
}

export function isBeforeOrEqual(time: string, target: string) {
  // Treat times after 18:00 as "evening" and earlier than 06:00 as "next-day late".
  // For sleep-before-target: if time is between 18:00 and 23:59 -> compare directly.
  // If between 00:00 and 05:59 -> always after target (late).
  const [th, tm] = time.split(":").map(Number);
  const [gh, gm] = target.split(":").map(Number);
  const tMin = th * 60 + tm;
  const gMin = gh * 60 + gm;
  if (th >= 18) return tMin <= gMin || gMin < 18 * 60; // user slept in evening before target
  return false;
}
