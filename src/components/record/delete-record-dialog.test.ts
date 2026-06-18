import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("record deletion confirmation", () => {
  it("uses the shared styled dialog on today and calendar pages", () => {
    const dialogSource = readFileSync(new URL("./DeleteRecordDialog.tsx", import.meta.url), "utf8");
    const todaySource = readFileSync(new URL("../../features/today/TodayPage.tsx", import.meta.url), "utf8");
    const calendarSource = readFileSync(new URL("../../features/calendar/CalendarPage.tsx", import.meta.url), "utf8");

    expect(dialogSource).toContain("确认删除");
    expect(dialogSource).toContain("删除后无法恢复");
    expect(todaySource).toContain("<DeleteRecordDialog");
    expect(calendarSource).toContain("<DeleteRecordDialog");
    expect(todaySource).not.toContain("confirm(");
    expect(calendarSource).not.toContain("confirm(");
  });
});
