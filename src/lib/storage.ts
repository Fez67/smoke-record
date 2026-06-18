import {
  DEFAULT_REASON_LABELS,
  type SmokeReason,
  type StorageSchema,
  type UserSettings,
} from "../models/smoke";
import { normalizeAppearance } from "./theme";

const STORAGE_KEY = "smoke-record-storage-v1";

function nowIso() {
  return new Date().toISOString();
}

export function createDefaultReasons(): SmokeReason[] {
  const createdAt = nowIso();
  return DEFAULT_REASON_LABELS.map((label, index) => ({
    id: `default_${index + 1}`,
    label,
    isDefault: true,
    createdAt,
  }));
}

export function createDefaultSettings(): UserSettings {
  const createdAt = nowIso();
  return {
    targetEnabled: false,
    dailyTarget: 8,
    firstDayOfWeek: "monday",
    appearance: "light",
    createdAt,
    updatedAt: createdAt,
  };
}

export function createDefaultSchema(): StorageSchema {
  return {
    version: 1,
    records: [],
    reasons: createDefaultReasons(),
    settings: createDefaultSettings(),
  };
}

export function validateStorageSchema(value: unknown): value is StorageSchema {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<StorageSchema>;
  if (data.version !== 1) return false;
  if (!Array.isArray(data.records) || !Array.isArray(data.reasons)) return false;
  if (!data.settings || typeof data.settings !== "object") return false;
  return data.records.every((record) => {
    const item = record as Partial<StorageSchema["records"][number]>;
    return typeof item.id === "string" && typeof item.timestamp === "string";
  });
}

export function loadStorage(): { data: StorageSchema; error?: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { data: createDefaultSchema() };
    const parsed = JSON.parse(raw) as unknown;
    if (!validateStorageSchema(parsed)) {
      return { data: createDefaultSchema(), error: "本地数据格式异常，已使用默认数据。" };
    }
    return {
      data: {
        ...parsed,
        settings: {
          ...parsed.settings,
          appearance: normalizeAppearance(parsed.settings.appearance),
        },
      },
    };
  } catch {
    return { data: createDefaultSchema(), error: "读取本地数据失败，已使用默认数据。" };
  }
}

export function saveStorage(data: StorageSchema): string | undefined {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return undefined;
  } catch {
    return "保存到浏览器本地失败，请导出备份后检查浏览器存储空间。";
  }
}

export function parseImportedJson(text: string): StorageSchema {
  const parsed = JSON.parse(text) as unknown;
  if (!validateStorageSchema(parsed)) {
    throw new Error("导入文件不是 V1 数据格式。");
  }
  return {
    ...parsed,
    settings: {
      ...parsed.settings,
      appearance: normalizeAppearance(parsed.settings.appearance),
    },
  };
}
