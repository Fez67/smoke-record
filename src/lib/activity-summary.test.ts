import { describe, expect, it } from "vitest";
import type { SmokeRecord } from "../models/smoke";
import { buildActivitySummary } from "./activity-summary";

function record(id: string, date: string): SmokeRecord {
  return {
    id,
    timestamp: `${date}T08:00:00.000Z`,
    createdAt: `${date}T08:00:00.000Z`,
    updatedAt: `${date}T08:00:00.000Z`,
  };
}

describe("buildActivitySummary", () => {
  it("calculates cumulative count and peak daily count", () => {
    const records = [
      record("1", "2026-06-15"),
      record("2", "2026-06-15"),
      record("3", "2026-06-16"),
    ];

    expect(buildActivitySummary(records, new Date("2026-06-16T12:00:00"))).toMatchObject({
      total: 3,
      peakDaily: 2,
    });
  });

  it("calculates current streak ending today", () => {
    const records = [
      record("1", "2026-06-14"),
      record("2", "2026-06-15"),
      record("3", "2026-06-16"),
    ];

    expect(buildActivitySummary(records, new Date("2026-06-16T12:00:00")).currentStreak).toBe(3);
  });

  it("returns zero current streak when today has no record", () => {
    const records = [record("1", "2026-06-15")];

    expect(buildActivitySummary(records, new Date("2026-06-16T12:00:00")).currentStreak).toBe(0);
  });

  it("calculates the longest streak across history", () => {
    const records = [
      record("1", "2026-06-01"),
      record("2", "2026-06-02"),
      record("3", "2026-06-04"),
      record("4", "2026-06-05"),
      record("5", "2026-06-06"),
    ];

    expect(buildActivitySummary(records, new Date("2026-06-16T12:00:00")).longestStreak).toBe(3);
  });
});
