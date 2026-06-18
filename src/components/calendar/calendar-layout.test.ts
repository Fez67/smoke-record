import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("calendar usability layout", () => {
  it("keeps daily records inside a fixed scroll viewport", () => {
    const source = readFileSync(new URL("./DayDetail.tsx", import.meta.url), "utf8");

    expect(source).toContain("记录显示");
    expect(source).toContain("overflow-y-auto");
    expect(source).toMatch(/h-\[(?:360|380|400)px\]/);
  });

  it("uses 48px month navigation buttons and larger arrows", () => {
    const source = readFileSync(new URL("./MonthCalendar.tsx", import.meta.url), "utf8");

    expect(source.match(/h-12 w-12/g)?.length).toBe(2);
    expect(source.match(/size=\{22\}/g)?.length).toBe(2);
  });
});
