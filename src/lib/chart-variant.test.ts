import { describe, expect, it } from "vitest";
import { getTrendChartVariant } from "./chart-variant";

describe("getTrendChartVariant", () => {
  it("uses period-specific chart forms for nominal tar statistics", () => {
    expect(getTrendChartVariant("tar", "day")).toBe("scatter");
    expect(getTrendChartVariant("tar", "week")).toBe("area");
    expect(getTrendChartVariant("tar", "month")).toBe("line");
    expect(getTrendChartVariant("tar", "year")).toBe("bar");
  });

  it("preserves the existing count chart choices", () => {
    expect(getTrendChartVariant("count", "day")).toBe("bar");
    expect(getTrendChartVariant("count", "week")).toBe("bar");
    expect(getTrendChartVariant("count", "month")).toBe("line");
    expect(getTrendChartVariant("count", "year")).toBe("bar");
  });
});
