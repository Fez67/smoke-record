import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("record modal usability layout", () => {
  it("limits the modal to the viewport and scrolls its content", () => {
    const source = readFileSync(new URL("../ui/Modal.tsx", import.meta.url), "utf8");

    expect(source).toContain("max-h-[calc(100dvh-1.5rem)]");
    expect(source).toContain("overflow-y-auto");
    expect(source).toContain("flex-col");
  });

  it("keeps record actions sticky and history chips on one horizontal row", () => {
    const modalSource = readFileSync(new URL("./RecordModal.tsx", import.meta.url), "utf8");
    const reasonSource = readFileSync(new URL("./ReasonSelector.tsx", import.meta.url), "utf8");

    expect(modalSource).toContain("sticky bottom-0");
    expect(modalSource.match(/horizontal-chip-scroll/g)?.length).toBeGreaterThanOrEqual(2);
    expect(reasonSource.match(/horizontal-chip-scroll/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it("uses the requested cigarette category example", () => {
    const modalSource = readFileSync(new URL("./RecordModal.tsx", import.meta.url), "utf8");

    expect(modalSource).toContain('placeholder="例如：白利群、七星"');
  });
});
