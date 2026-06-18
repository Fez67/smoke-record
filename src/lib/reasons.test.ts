import { describe, expect, it } from "vitest";
import type { SmokeReason } from "../models/smoke";
import { splitReasons, validateNewReason } from "./reasons";

const reasons: SmokeReason[] = [
  { id: "default_1", label: "压力大", isDefault: true, createdAt: "2026-06-01T00:00:00.000Z" },
  { id: "custom_1", label: "开会后", isDefault: false, createdAt: "2026-06-02T00:00:00.000Z" },
  {
    id: "default_2",
    label: "饭后",
    isDefault: true,
    isHidden: true,
    createdAt: "2026-06-01T00:00:00.000Z",
  },
];

describe("reason management", () => {
  it("rejects duplicate labels including hidden reasons", () => {
    expect(validateNewReason(" 压力大 ", reasons)).toBe("该原因已存在。");
    expect(validateNewReason("饭后", reasons)).toBe("该原因已存在。");
  });

  it("rejects labels longer than 12 characters", () => {
    expect(validateNewReason("这是一个超过十二个字符的自定义原因", reasons)).toContain("12");
  });

  it("separates default, custom, and hidden reasons", () => {
    const groups = splitReasons(reasons);

    expect(groups.defaults.map((item) => item.label)).toEqual(["压力大"]);
    expect(groups.custom.map((item) => item.label)).toEqual(["开会后"]);
    expect(groups.hidden.map((item) => item.label)).toEqual(["饭后"]);
  });
});
