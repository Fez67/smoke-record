import type { SmokeRecord } from "../models/smoke";
import { addDays, startOfDay, toDateKey } from "./date";
import { countByDate } from "./stats";

export type ActivitySummary = {
  total: number;
  peakDaily: number;
  currentStreak: number;
  longestStreak: number;
};

export type ActivityDay = {
  date: Date;
  dateKey: string;
  count: number;
};

function parseDateKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function buildActivitySummary(records: SmokeRecord[], now = new Date()): ActivitySummary {
  const counts = countByDate(records);
  const dateKeys = Object.keys(counts).sort();
  const peakDaily = Math.max(0, ...Object.values(counts));

  let longestStreak = 0;
  let runningStreak = 0;
  let previousDate: Date | undefined;
  for (const key of dateKeys) {
    const currentDate = parseDateKey(key);
    const isConsecutive =
      previousDate !== undefined && startOfDay(currentDate).getTime() - startOfDay(previousDate).getTime() === 86_400_000;
    runningStreak = isConsecutive ? runningStreak + 1 : 1;
    longestStreak = Math.max(longestStreak, runningStreak);
    previousDate = currentDate;
  }

  let currentStreak = 0;
  let cursor = startOfDay(now);
  while ((counts[toDateKey(cursor)] || 0) > 0) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  return {
    total: records.length,
    peakDaily,
    currentStreak,
    longestStreak,
  };
}

export function buildActivityDays(records: SmokeRecord[], now = new Date(), dayCount = 365): ActivityDay[] {
  const counts = countByDate(records);
  const end = startOfDay(now);
  const start = addDays(end, -(dayCount - 1));
  return Array.from({ length: dayCount }, (_, index) => {
    const date = addDays(start, index);
    const dateKey = toDateKey(date);
    return { date, dateKey, count: counts[dateKey] || 0 };
  });
}
