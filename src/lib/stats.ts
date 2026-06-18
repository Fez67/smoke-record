import {
  addDays,
  daysInMonth,
  endOfDay,
  rangeDays,
  startOfDay,
  startOfWeek,
  toDateKey,
} from "./date";
import type { SmokeRecord, StatsPeriod, UserSettings } from "../models/smoke";

export type DateRange = {
  start: Date;
  end: Date;
};

export type TrendPoint = {
  label: string;
  count: number;
  target?: number;
  dateKey?: string;
  exceeded?: boolean;
};

export type ReasonPoint = {
  label: string;
  count: number;
  percent: number;
};

export function getPeriodRange(period: StatsPeriod, settings: UserSettings, now = new Date()): DateRange {
  if (period === "day") return { start: startOfDay(now), end: endOfDay(now) };
  if (period === "week") {
    const start = startOfWeek(now, settings.firstDayOfWeek);
    return { start, end: endOfDay(addDays(start, 6)) };
  }
  if (period === "month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { start, end: endOfDay(new Date(now.getFullYear(), now.getMonth(), daysInMonth(now))) };
  }
  const start = new Date(now.getFullYear(), 0, 1);
  return { start, end: endOfDay(new Date(now.getFullYear(), 11, 31)) };
}

export function getPreviousRange(period: StatsPeriod, settings: UserSettings, now = new Date()): DateRange {
  if (period === "day") {
    const previous = addDays(now, -1);
    return { start: startOfDay(previous), end: endOfDay(previous) };
  }
  if (period === "week") {
    const current = getPeriodRange("week", settings, now);
    const start = addDays(current.start, -7);
    return { start, end: endOfDay(addDays(start, 6)) };
  }
  if (period === "month") {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return { start, end: endOfDay(new Date(start.getFullYear(), start.getMonth() + 1, 0)) };
  }
  const start = new Date(now.getFullYear() - 1, 0, 1);
  return { start, end: endOfDay(new Date(now.getFullYear() - 1, 11, 31)) };
}

export function recordsInRange(records: SmokeRecord[], range: DateRange) {
  return records.filter((record) => {
    const timestamp = new Date(record.timestamp);
    return timestamp >= range.start && timestamp <= range.end;
  });
}

export function countByDate(records: SmokeRecord[]) {
  return records.reduce<Record<string, number>>((map, record) => {
    const key = toDateKey(record.timestamp);
    map[key] = (map[key] || 0) + 1;
    return map;
  }, {});
}

export function buildTrendData(
  records: SmokeRecord[],
  period: StatsPeriod,
  settings: UserSettings,
  now = new Date(),
): TrendPoint[] {
  const counts = countByDate(records);
  const target = settings.targetEnabled ? settings.dailyTarget : undefined;
  if (period === "week") {
    const range = getPeriodRange("week", settings, now);
    return rangeDays(range.start, range.end).map((day) => {
      const count = counts[toDateKey(day)] || 0;
      return {
        label: day.toLocaleDateString("zh-CN", { weekday: "short" }),
        count,
        target,
        dateKey: toDateKey(day),
        exceeded: target !== undefined && count > target,
      };
    });
  }
  if (period === "month") {
    const range = getPeriodRange("month", settings, now);
    return rangeDays(range.start, range.end).map((day) => {
      const count = counts[toDateKey(day)] || 0;
      return {
        label: `${day.getDate()}`,
        count,
        target,
        dateKey: toDateKey(day),
        exceeded: target !== undefined && count > target,
      };
    });
  }
  if (period === "year") {
    return Array.from({ length: 12 }, (_, index) => {
      const monthRecords = records.filter((record) => {
        const date = new Date(record.timestamp);
        return date.getFullYear() === now.getFullYear() && date.getMonth() === index;
      });
      return { label: `${index + 1}月`, count: monthRecords.length };
    });
  }
  const todayRecords = recordsInRange(records, getPeriodRange("day", settings, now));
  return Array.from({ length: 24 }, (_, hour) => ({
    label: `${hour}`,
    count: todayRecords.filter((record) => new Date(record.timestamp).getHours() === hour).length,
  }));
}

export function buildReasonRank(records: SmokeRecord[]): ReasonPoint[] {
  const total = records.length;
  if (!total) return [];
  const counts = records.reduce<Record<string, number>>((map, record) => {
    const label = record.reasonText?.trim() || "未填写";
    map[label] = (map[label] || 0) + 1;
    return map;
  }, {});
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 5);
  const rest = sorted.slice(5).reduce((sum, [, count]) => sum + count, 0);
  const rows = rest > 0 ? [...top, ["其他", rest] as [string, number]] : top;
  return rows.map(([label, count]) => ({ label, count, percent: Math.round((count / total) * 100) }));
}

export function buildCigaretteRank(records: SmokeRecord[]): ReasonPoint[] {
  const namedRecords = records.filter((record) => record.cigaretteName?.trim());
  const total = namedRecords.length;
  if (!total) return [];
  const counts = namedRecords.reduce<Record<string, number>>((map, record) => {
    const label = record.cigaretteName?.trim() || "未填写";
    map[label] = (map[label] || 0) + 1;
    return map;
  }, {});
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 5);
  const rest = sorted.slice(5).reduce((sum, [, count]) => sum + count, 0);
  const rows = rest > 0 ? [...top, ["其他", rest] as [string, number]] : top;
  return rows.map(([label, count]) => ({ label, count, percent: Math.round((count / total) * 100) }));
}

export function buildHourDistribution(records: SmokeRecord[]) {
  return Array.from({ length: 24 }, (_, hour) => ({
    label: `${hour}:00`,
    hour,
    count: records.filter((record) => new Date(record.timestamp).getHours() === hour).length,
  }));
}

export function summarizeRange(records: SmokeRecord[], range: DateRange, settings: UserSettings) {
  const rangeRecords = recordsInRange(records, range);
  const days = rangeDays(range.start, range.end);
  const counts = countByDate(rangeRecords);
  const dailyTarget = settings.targetEnabled ? settings.dailyTarget : undefined;
  const achievedDays =
    dailyTarget === undefined ? undefined : days.filter((day) => (counts[toDateKey(day)] || 0) <= dailyTarget).length;
  const exceededDays =
    dailyTarget === undefined ? undefined : days.filter((day) => (counts[toDateKey(day)] || 0) > dailyTarget).length;
  return {
    total: rangeRecords.length,
    average: rangeRecords.length / Math.max(days.length, 1),
    achievedDays,
    exceededDays,
    days: days.length,
  };
}

export function getTopReason(records: SmokeRecord[]) {
  return buildReasonRank(records)[0];
}

export function getPeakHour(records: SmokeRecord[]) {
  const buckets = buildHourDistribution(records).sort((a, b) => b.count - a.count);
  return buckets[0]?.count ? buckets[0] : undefined;
}

export function buildInsights(
  records: SmokeRecord[],
  period: StatsPeriod,
  settings: UserSettings,
  now = new Date(),
) {
  const currentRange = getPeriodRange(period, settings, now);
  const previousRange = getPreviousRange(period, settings, now);
  const currentRecords = recordsInRange(records, currentRange);
  const previousRecords = recordsInRange(records, previousRange);
  const current = summarizeRange(records, currentRange, settings);
  const topReason = getTopReason(currentRecords);
  const topCigarette = buildCigaretteRank(currentRecords)[0];
  const peakHour = getPeakHour(currentRecords);
  const delta = currentRecords.length - previousRecords.length;
  const insights: string[] = [];

  if (currentRecords.length === 0) {
    insights.push("当前范围还没有记录，可以先记录一次作为起点。");
    return insights;
  }
  if (currentRecords.length < 3) {
    insights.push("当前数据还比较少，先保留记录，不急着判断趋势。");
  } else {
    const direction = delta > 0 ? "多" : delta < 0 ? "少" : "持平";
    insights.push(`当前范围比上一周期${direction}${Math.abs(delta)}次。`);
  }
  insights.push(`当前范围日均 ${current.average.toFixed(1)} 次。`);
  if (topReason) insights.push(`最常见原因是“${topReason.label}”，占比 ${topReason.percent}%。`);
  if (topCigarette) insights.push(`记录最多的香烟类别是“${topCigarette.label}”，占比 ${topCigarette.percent}%。`);
  if (peakHour) insights.push(`高频时段集中在 ${peakHour.label} 附近。`);
  if (settings.targetEnabled && current.exceededDays !== undefined) {
    insights.push(`当前范围有 ${current.exceededDays} 天超出每日限额。`);
  }
  return insights;
}
