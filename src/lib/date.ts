import type { UserSettings } from "../models/smoke";

export const DAY_MS = 24 * 60 * 60 * 1000;

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function endOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

export function toDateKey(date: Date | string) {
  const value = typeof date === "string" ? new Date(date) : date;
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, "0");
  const day = `${value.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function toDateTimeInputValue(date: Date | string) {
  const value = typeof date === "string" ? new Date(date) : date;
  const yyyy = value.getFullYear();
  const mm = `${value.getMonth() + 1}`.padStart(2, "0");
  const dd = `${value.getDate()}`.padStart(2, "0");
  const hh = `${value.getHours()}`.padStart(2, "0");
  const min = `${value.getMinutes()}`.padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

export function formatDateZh(date: Date | string) {
  const value = typeof date === "string" ? new Date(date) : date;
  return value.toLocaleDateString("zh-CN", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

export function formatTimeZh(date: Date | string) {
  const value = typeof date === "string" ? new Date(date) : date;
  return value.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function addDays(date: Date, count: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + count);
  return next;
}

export function addMonths(date: Date, count: number) {
  return new Date(date.getFullYear(), date.getMonth() + count, 1);
}

export function startOfWeek(date: Date, firstDayOfWeek: UserSettings["firstDayOfWeek"]) {
  const day = date.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const sundayOffset = -day;
  return startOfDay(addDays(date, firstDayOfWeek === "monday" ? mondayOffset : sundayOffset));
}

export function rangeDays(start: Date, end: Date) {
  const days: Date[] = [];
  let cursor = startOfDay(start);
  const last = startOfDay(end);
  while (cursor <= last) {
    days.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return days;
}

export function daysInMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function monthLabel(date: Date) {
  return date.toLocaleDateString("zh-CN", { year: "numeric", month: "long" });
}

export function isSameDay(a: Date | string, b: Date | string) {
  return toDateKey(a) === toDateKey(b);
}
