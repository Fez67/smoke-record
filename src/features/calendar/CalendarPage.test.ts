import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getCalendarGridRange } from "../../lib/calendar-grid";

describe("CalendarPage layout", () => {
  it("renders the monthly calendar before the annual activity heatmap", () => {
    const source = readFileSync(new URL("./CalendarPage.tsx", import.meta.url), "utf8");
    const monthCalendarIndex = source.indexOf("<MonthCalendar");
    const activityHeatmapIndex = source.indexOf("<ActivityHeatmap");

    expect(monthCalendarIndex).toBeGreaterThan(-1);
    expect(activityHeatmapIndex).toBeGreaterThan(-1);
    expect(monthCalendarIndex).toBeLessThan(activityHeatmapIndex);
  });

  it("loads the complete 42-day grid including adjacent months", () => {
    const range = getCalendarGridRange(new Date(2026, 5, 1), "monday");

    expect(range.start).toEqual(new Date(2026, 5, 1));
    expect(range.end).toEqual(new Date(2026, 6, 12, 23, 59, 59, 999));
  });

  it("switches the visible month when an adjacent date is selected", () => {
    const source = readFileSync(new URL("./CalendarPage.tsx", import.meta.url), "utf8");

    expect(source).toContain("setMonth(new Date(date.getFullYear(), date.getMonth(), 1))");
  });
});
