import {
  addDays,
  daysInMonth,
  endOfDay,
  rangeDays,
  startOfDay,
  startOfWeek,
  toDateKey,
} from "./date";
import type { SmokeRecord, StatsMetric, StatsPeriod, UserSettings } from "../models/smoke";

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

export function getElapsedPeriodRange(
  period: StatsPeriod,
  settings: UserSettings,
  now = new Date(),
): DateRange {
  const displayRange = getPeriodRange(period, settings, now);
  return {
    start: displayRange.start,
    end: period === "day" ? new Date(now) : endOfDay(now),
  };
}

export function getComparablePeriodRanges(
  period: StatsPeriod,
  settings: UserSettings,
  now = new Date(),
): { current: DateRange; previous: DateRange } {
  const current = getElapsedPeriodRange(period, settings, now);

  if (period === "day") {
    const previousStart = startOfDay(addDays(now, -1));
    const previousEnd = new Date(previousStart);
    previousEnd.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), now.getMilliseconds());
    return { current, previous: { start: previousStart, end: previousEnd } };
  }

  if (period === "week") {
    const previousStart = addDays(current.start, -7);
    const elapsedDays = Math.round((startOfDay(current.end).getTime() - current.start.getTime()) / 86_400_000);
    return {
      current,
      previous: { start: previousStart, end: endOfDay(addDays(previousStart, elapsedDays)) },
    };
  }

  if (period === "month") {
    const previousStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousLastDay = daysInMonth(previousStart);
    const comparableDay = Math.min(now.getDate(), previousLastDay);
    return {
      current,
      previous: {
        start: previousStart,
        end: endOfDay(new Date(previousStart.getFullYear(), previousStart.getMonth(), comparableDay)),
      },
    };
  }

  const previousStart = new Date(now.getFullYear() - 1, 0, 1);
  const previousMonth = now.getMonth();
  const previousLastDay = daysInMonth(new Date(now.getFullYear() - 1, previousMonth, 1));
  const comparableDay = Math.min(now.getDate(), previousLastDay);
  return {
    current,
    previous: {
      start: previousStart,
      end: endOfDay(new Date(now.getFullYear() - 1, previousMonth, comparableDay)),
    },
  };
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

function recordMetricValue(record: SmokeRecord, metric: StatsMetric) {
  if (metric === "count") return 1;
  return typeof record.tarContentMg === "number" && Number.isFinite(record.tarContentMg) ? record.tarContentMg : 0;
}

function sumMetric(records: SmokeRecord[], metric: StatsMetric) {
  return records.reduce((sum, record) => sum + recordMetricValue(record, metric), 0);
}

function metricByDate(records: SmokeRecord[], metric: StatsMetric) {
  return records.reduce<Record<string, number>>((map, record) => {
    const key = toDateKey(record.timestamp);
    map[key] = (map[key] || 0) + recordMetricValue(record, metric);
    return map;
  }, {});
}

export function buildTrendData(
  records: SmokeRecord[],
  period: StatsPeriod,
  settings: UserSettings,
  now = new Date(),
  metric: StatsMetric = "count",
): TrendPoint[] {
  const counts = metricByDate(records, metric);
  const target = metric === "count" && settings.targetEnabled ? settings.dailyTarget : undefined;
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
      return { label: `${index + 1}月`, count: sumMetric(monthRecords, metric) };
    });
  }
  const todayRecords = recordsInRange(records, getPeriodRange("day", settings, now));
  return Array.from({ length: 24 }, (_, hour) => ({
    label: `${hour}`,
    count: sumMetric(
      todayRecords.filter((record) => new Date(record.timestamp).getHours() === hour),
      metric,
    ),
  }));
}

export function buildReasonRank(records: SmokeRecord[], metric: StatsMetric = "count"): ReasonPoint[] {
  const total = sumMetric(records, metric);
  if (!total) return [];
  const counts = records.reduce<Record<string, number>>((map, record) => {
    const label = record.reasonText?.trim() || "未填写";
    map[label] = (map[label] || 0) + recordMetricValue(record, metric);
    return map;
  }, {});
  const sorted = Object.entries(counts)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 5);
  const rest = sorted.slice(5).reduce((sum, [, count]) => sum + count, 0);
  const rows = rest > 0 ? [...top, ["其他", rest] as [string, number]] : top;
  return rows.map(([label, count]) => ({ label, count, percent: Math.round((count / total) * 100) }));
}

export function buildCigaretteRank(records: SmokeRecord[], metric: StatsMetric = "count"): ReasonPoint[] {
  const namedRecords = records.filter((record) => record.cigaretteName?.trim());
  const total = sumMetric(namedRecords, metric);
  if (!total) return [];
  const counts = namedRecords.reduce<Record<string, number>>((map, record) => {
    const label = record.cigaretteName?.trim() || "未填写";
    map[label] = (map[label] || 0) + recordMetricValue(record, metric);
    return map;
  }, {});
  const sorted = Object.entries(counts)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 5);
  const rest = sorted.slice(5).reduce((sum, [, count]) => sum + count, 0);
  const rows = rest > 0 ? [...top, ["其他", rest] as [string, number]] : top;
  return rows.map(([label, count]) => ({ label, count, percent: Math.round((count / total) * 100) }));
}

export function buildHourDistribution(records: SmokeRecord[], metric: StatsMetric = "count") {
  return Array.from({ length: 24 }, (_, hour) => ({
    label: `${hour}:00`,
    hour,
    count: sumMetric(
      records.filter((record) => new Date(record.timestamp).getHours() === hour),
      metric,
    ),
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

export function summarizeTarRange(records: SmokeRecord[], range: DateRange) {
  const rangeRecords = recordsInRange(records, range);
  const days = rangeDays(range.start, range.end);
  const filledRecords = rangeRecords.filter(
    (record) => typeof record.tarContentMg === "number" && Number.isFinite(record.tarContentMg),
  ).length;
  const total = sumMetric(rangeRecords, "tar");
  return {
    total,
    average: total / Math.max(days.length, 1),
    filledRecords,
    totalRecords: rangeRecords.length,
    completeness: rangeRecords.length ? filledRecords / rangeRecords.length : 0,
    days: days.length,
  };
}

export function getTopReason(records: SmokeRecord[], metric: StatsMetric = "count") {
  return buildReasonRank(records, metric)[0];
}

export function getPeakHour(records: SmokeRecord[], metric: StatsMetric = "count") {
  const buckets = buildHourDistribution(records, metric).sort((a, b) => b.count - a.count);
  return buckets[0]?.count ? buckets[0] : undefined;
}

export function buildInsights(
  records: SmokeRecord[],
  period: StatsPeriod,
  settings: UserSettings,
  now = new Date(),
  metric: StatsMetric = "count",
) {
  const { current: currentRange, previous: previousRange } = getComparablePeriodRanges(period, settings, now);
  const currentRecords = recordsInRange(records, currentRange);
  const previousRecords = recordsInRange(records, previousRange);
  if (metric === "tar") {
    const current = summarizeTarRange(records, currentRange);
    const previous = summarizeTarRange(records, previousRange);
    const topReason = getTopReason(currentRecords, "tar");
    const topCigarette = buildCigaretteRank(currentRecords, "tar")[0];
    const peakHour = getPeakHour(currentRecords, "tar");
    const delta = current.total - previous.total;
    const insights: string[] = [];

    if (current.filledRecords === 0) {
      insights.push(
        current.totalRecords
          ? "当前范围已有记录，但尚未填写焦油含量，暂时无法形成标称焦油趋势。"
          : "当前范围还没有记录，可以先记录一次作为起点。",
      );
      return insights;
    }

    if (delta === 0) {
      insights.push("当前范围标称焦油总量与上一周期持平。");
    } else {
      insights.push(
        `当前范围标称焦油总量较上一周期${delta > 0 ? "增加" : "减少"}${Math.abs(delta).toFixed(1)} mg。`,
      );
    }
    insights.push(`当前范围日均标称焦油量 ${current.average.toFixed(1)} mg。`);
    insights.push(`焦油记录完整度为 ${current.filledRecords} / ${current.totalRecords}。`);
    if (topReason) insights.push(`标称焦油量最高的原因是“${topReason.label}”，占比 ${topReason.percent}%。`);
    if (topCigarette) {
      insights.push(`标称焦油量最高的香烟类别是“${topCigarette.label}”，占比 ${topCigarette.percent}%。`);
    }
    if (peakHour) insights.push(`标称焦油量较高的时段集中在 ${peakHour.label} 附近。`);
    return insights;
  }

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
