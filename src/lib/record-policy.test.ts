import { describe, expect, it } from "vitest";
import type { SmokeRecord, UserSettings } from "../models/smoke";
import { getRecordDetailRequirement } from "./record-policy";

const settings: UserSettings = {
  targetEnabled: true,
  dailyTarget: 5,
  firstDayOfWeek: "monday",
  appearance: "light",
  createdAt: "2026-06-01T00:00:00.000Z",
  updatedAt: "2026-06-01T00:00:00.000Z",
};

function record(id: string, timestamp: string): SmokeRecord {
  return { id, timestamp, createdAt: timestamp, updatedAt: timestamp };
}

const fiveRecords = Array.from({ length: 5 }, (_, index) =>
  record(`${index}`, `2026-06-18T${String(index + 8).padStart(2, "0")}:00:00+08:00`),
);

describe("getRecordDetailRequirement", () => {
  it("requires details when a new record exceeds that date's limit", () => {
    expect(
      getRecordDetailRequirement({
        records: fiveRecords,
        settings,
        draftTimestamp: "2026-06-18T20:00",
      }),
    ).toMatchObject({ required: true, projectedCount: 6, dailyLimit: 5 });
  });

  it("does not count the edited record twice on the same date", () => {
    expect(
      getRecordDetailRequirement({
        records: fiveRecords,
        settings,
        draftTimestamp: "2026-06-18T20:00",
        editingRecordId: "0",
      }),
    ).toMatchObject({ required: false, projectedCount: 5 });
  });

  it("uses the destination date when an edited record moves across days", () => {
    const records = [...fiveRecords, record("other", "2026-06-19T08:00:00+08:00")];

    expect(
      getRecordDetailRequirement({
        records,
        settings: { ...settings, dailyTarget: 1 },
        draftTimestamp: "2026-06-19T20:00",
        editingRecordId: "0",
      }),
    ).toMatchObject({ required: true, projectedCount: 2 });
  });

  it("does not require details when the limit is disabled", () => {
    expect(
      getRecordDetailRequirement({
        records: fiveRecords,
        settings: { ...settings, targetEnabled: false },
        draftTimestamp: "2026-06-18T20:00",
      }),
    ).toMatchObject({ required: false, projectedCount: 6, dailyLimit: undefined });
  });
});
