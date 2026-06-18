import type { SmokeRecord, UserSettings } from "../models/smoke";
import { toDateKey } from "./date";

type RecordDetailRequirementInput = {
  records: SmokeRecord[];
  settings: UserSettings;
  draftTimestamp: string;
  editingRecordId?: string;
};

export function getRecordDetailRequirement({
  records,
  settings,
  draftTimestamp,
  editingRecordId,
}: RecordDetailRequirementInput) {
  const dateKey = toDateKey(draftTimestamp);
  const existingCount = records.filter(
    (record) => record.id !== editingRecordId && toDateKey(record.timestamp) === dateKey,
  ).length;
  const projectedCount = existingCount + 1;
  const dailyLimit = settings.targetEnabled ? settings.dailyTarget : undefined;

  return {
    required: dailyLimit !== undefined && projectedCount > dailyLimit,
    projectedCount,
    dailyLimit,
  };
}
