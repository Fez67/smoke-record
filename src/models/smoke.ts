export type SmokeRecord = {
  id: string;
  timestamp: string;
  reasonId?: string;
  reasonText?: string;
  cigaretteName?: string;
  tarContentMg?: number;
  note?: string;
  createdAt: string;
  updatedAt: string;
};

export type SmokeReason = {
  id: string;
  label: string;
  isDefault: boolean;
  isHidden?: boolean;
  createdAt: string;
};

export type Appearance = "light" | "dark";

export type UserSettings = {
  dailyTarget?: number;
  targetEnabled: boolean;
  firstDayOfWeek: "monday" | "sunday";
  appearance?: Appearance;
  createdAt: string;
  updatedAt: string;
};

export type StorageSchema = {
  version: 1;
  records: SmokeRecord[];
  reasons: SmokeReason[];
  settings: UserSettings;
};

export type StatsPeriod = "day" | "week" | "month" | "year";
export type StatsMetric = "count" | "tar";

export type RecordDraft = {
  timestamp: string;
  reasonId?: string;
  reasonText?: string;
  cigaretteName?: string;
  tarContentMg?: number;
  note?: string;
};

export const CUSTOM_REASON_MAX_LENGTH = 12;
export const NOTE_MAX_LENGTH = 200;
export const CUSTOM_REASON_HISTORY_LIMIT = 3;
export const TAR_HISTORY_LIMIT = 3;

export const DEFAULT_REASON_LABELS = [
  "压力大",
  "无聊",
  "饭后",
  "社交",
  "工作间隙",
  "情绪低落",
  "习惯性",
  "喝酒 / 咖啡后",
];
