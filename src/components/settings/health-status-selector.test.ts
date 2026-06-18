import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("health status selector", () => {
  it("uses a custom accessible radio group instead of a native select", () => {
    const selectorSource = readFileSync(new URL("./HealthStatusSelector.tsx", import.meta.url), "utf8");
    const modalSource = readFileSync(new URL("./LimitRecommendationModal.tsx", import.meta.url), "utf8");

    expect(selectorSource).toContain('role="radiogroup"');
    expect(selectorSource).toContain('role="radio"');
    expect(selectorSource).toContain("aria-checked");
    expect(modalSource).toContain("<HealthStatusSelector");
    expect(modalSource).not.toContain("<select");
  });
});
