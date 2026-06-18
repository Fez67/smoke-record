import { describe, expect, it } from "vitest";
import { shouldShowOverLimitDialog } from "./ui-state";

describe("shouldShowOverLimitDialog", () => {
  it("shows when today's count crosses the limit", () => {
    expect(
      shouldShowOverLimitDialog({
        beforeCount: 5,
        afterCount: 6,
        limit: 5,
        dateKey: "2026-06-18",
      }),
    ).toBe(true);
  });

  it("does not show without a threshold crossing", () => {
    expect(
      shouldShowOverLimitDialog({
        beforeCount: 6,
        afterCount: 7,
        limit: 5,
        dateKey: "2026-06-18",
      }),
    ).toBe(false);
  });

  it("does not show again after dismissal on the same day", () => {
    expect(
      shouldShowOverLimitDialog({
        beforeCount: 5,
        afterCount: 6,
        limit: 5,
        dateKey: "2026-06-18",
        dismissedDateKey: "2026-06-18",
      }),
    ).toBe(false);
  });
});
