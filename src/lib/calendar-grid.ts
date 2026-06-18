import type { UserSettings } from "../models/smoke";
import { addDays, endOfDay, startOfWeek } from "./date";

export function getCalendarGridRange(
  month: Date,
  firstDayOfWeek: UserSettings["firstDayOfWeek"],
) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = startOfWeek(firstDay, firstDayOfWeek);
  return { start, end: endOfDay(addDays(start, 41)) };
}
