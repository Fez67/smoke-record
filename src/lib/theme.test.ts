import { describe, expect, it } from "vitest";
import { normalizeAppearance } from "./theme";

describe("normalizeAppearance", () => {
  it("defaults missing appearance to light", () => {
    expect(normalizeAppearance(undefined)).toBe("light");
  });

  it("accepts light and dark values", () => {
    expect(normalizeAppearance("light")).toBe("light");
    expect(normalizeAppearance("dark")).toBe("dark");
  });

  it("rejects unknown values", () => {
    expect(normalizeAppearance("system")).toBe("light");
  });
});
