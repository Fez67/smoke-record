import { describe, expect, it } from "vitest";
import { getLimitColor } from "./limit-color";

describe("getLimitColor", () => {
  it("uses green at the beginning", () => {
    expect(getLimitColor(1, 10)).toBe("#16a34a");
  });

  it("moves toward yellow near the limit", () => {
    expect(getLimitColor(7, 10)).toBe("#eab308");
  });

  it("uses red at and above the limit", () => {
    expect(getLimitColor(10, 10)).toBe("#dc2626");
    expect(getLimitColor(12, 10)).toBe("#dc2626");
  });
});
