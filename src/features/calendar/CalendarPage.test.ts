import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("CalendarPage layout", () => {
  it("renders the monthly calendar before the annual activity heatmap", () => {
    const source = readFileSync(new URL("./CalendarPage.tsx", import.meta.url), "utf8");
    const monthCalendarIndex = source.indexOf("<MonthCalendar");
    const activityHeatmapIndex = source.indexOf("<ActivityHeatmap");

    expect(monthCalendarIndex).toBeGreaterThan(-1);
    expect(activityHeatmapIndex).toBeGreaterThan(-1);
    expect(monthCalendarIndex).toBeLessThan(activityHeatmapIndex);
  });
});
