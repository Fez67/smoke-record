import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("profile page card layout", () => {
  it("stretches only the first-row cards at the desktop breakpoint", () => {
    const source = readFileSync(new URL("./ProfilePage.tsx", import.meta.url), "utf8");

    expect(source.match(/lg:self-stretch/g)?.length).toBe(2);
    expect(source).not.toContain('className="self-stretch');
  });
});
