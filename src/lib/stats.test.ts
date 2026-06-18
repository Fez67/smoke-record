import { describe, expect, it } from "vitest";
import type { SmokeRecord, UserSettings } from "../models/smoke";
import {
  buildCigaretteRank,
  buildHourDistribution,
  buildInsights,
  buildReasonRank,
  buildTrendData,
  getComparablePeriodRanges,
  getElapsedPeriodRange,
  getPeriodRange,
  summarizeRange,
  summarizeTarRange,
} from "./stats";

const settings: UserSettings = {
  targetEnabled: true,
  dailyTarget: 5,
  firstDayOfWeek: "monday",
  createdAt: "2026-06-01T00:00:00.000Z",
  updatedAt: "2026-06-01T00:00:00.000Z",
};

function record(
  id: string,
  timestamp: string,
  tarContentMg: number | undefined,
  reasonText: string,
  cigaretteName: string,
): SmokeRecord {
  return {
    id,
    timestamp,
    tarContentMg,
    reasonText,
    cigaretteName,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

const records = [
  record("1", "2026-06-15T09:00:00+08:00", 10, "饭后", "七星10"),
  record("2", "2026-06-15T15:00:00+08:00", 8.5, "压力大", "白利群"),
  record("3", "2026-06-16T09:30:00+08:00", undefined, "饭后", "七星10"),
];

describe("nominal tar statistics", () => {
  it("sums only filled tar values and reports record completeness", () => {
    const range = getPeriodRange("week", settings, new Date("2026-06-18T12:00:00+08:00"));

    expect(summarizeTarRange(records, range)).toMatchObject({
      total: 18.5,
      filledRecords: 2,
      totalRecords: 3,
      completeness: 2 / 3,
      days: 7,
    });
  });

  it("builds weekly trend data from nominal tar values", () => {
    const trend = buildTrendData(records, "week", settings, new Date("2026-06-18T12:00:00+08:00"), "tar");

    expect(trend.find((point) => point.dateKey === "2026-06-15")?.count).toBe(18.5);
    expect(trend.find((point) => point.dateKey === "2026-06-16")?.count).toBe(0);
    expect(trend.every((point) => point.target === undefined)).toBe(true);
  });

  it("ranks reasons by nominal tar amount instead of record count", () => {
    expect(buildReasonRank(records, "tar")).toEqual([
      { label: "饭后", count: 10, percent: 54 },
      { label: "压力大", count: 8.5, percent: 46 },
    ]);
  });

  it("ranks cigarette categories by nominal tar amount", () => {
    expect(buildCigaretteRank(records, "tar")).toEqual([
      { label: "七星10", count: 10, percent: 54 },
      { label: "白利群", count: 8.5, percent: 46 },
    ]);
  });

  it("aggregates hourly distribution by nominal tar amount", () => {
    const distribution = buildHourDistribution(records, "tar");

    expect(distribution.find((point) => point.hour === 9)?.count).toBe(10);
    expect(distribution.find((point) => point.hour === 15)?.count).toBe(8.5);
  });

  it("builds tar-specific insights without implying a safe limit", () => {
    const insights = buildInsights(records, "week", settings, new Date("2026-06-18T12:00:00+08:00"), "tar");
    const text = insights.join(" ");

    expect(text).toContain("标称焦油");
    expect(text).toContain("2 / 3");
    expect(text).not.toContain("焦油限额");
    expect(text).not.toContain("安全摄入");
  });
});

describe("elapsed period statistics", () => {
  it("excludes future weekdays from averages and limit-day counts", () => {
    const now = new Date("2026-06-18T12:00:00+08:00");
    const range = getElapsedPeriodRange("week", settings, now);
    const summary = summarizeRange([], range, settings);

    expect(range.start.getDay()).toBe(1);
    expect(range.end.getDate()).toBe(18);
    expect(summary.days).toBe(4);
    expect(summary.achievedDays).toBe(4);
  });

  it("compares a partial week with the same span of the previous week", () => {
    const ranges = getComparablePeriodRanges("week", settings, new Date("2026-06-18T12:00:00+08:00"));

    expect(ranges.current.start.getDate()).toBe(15);
    expect(ranges.current.end.getDate()).toBe(18);
    expect(ranges.previous.start.getDate()).toBe(8);
    expect(ranges.previous.end.getDate()).toBe(11);
  });

  it("uses the same clock time for day comparison", () => {
    const ranges = getComparablePeriodRanges("day", settings, new Date("2026-06-18T12:34:00+08:00"));

    expect(ranges.current.end.getHours()).toBe(12);
    expect(ranges.current.end.getMinutes()).toBe(34);
    expect(ranges.previous.end.getHours()).toBe(12);
    expect(ranges.previous.end.getMinutes()).toBe(34);
  });

  it("caps a previous month comparison at that month's last day", () => {
    const ranges = getComparablePeriodRanges("month", settings, new Date("2026-03-31T12:00:00+08:00"));

    expect(ranges.current.end.getDate()).toBe(31);
    expect(ranges.previous.end.getMonth()).toBe(1);
    expect(ranges.previous.end.getDate()).toBe(28);
  });

  it("maps leap day year comparison to February 28", () => {
    const ranges = getComparablePeriodRanges("year", settings, new Date("2028-02-29T12:00:00+08:00"));

    expect(ranges.previous.end.getFullYear()).toBe(2027);
    expect(ranges.previous.end.getMonth()).toBe(1);
    expect(ranges.previous.end.getDate()).toBe(28);
  });
});
