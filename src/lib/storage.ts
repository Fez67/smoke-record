import {
  CUSTOM_REASON_MAX_LENGTH,
  NOTE_MAX_LENGTH,
  DEFAULT_REASON_LABELS,
  type SmokeRecord,
  type SmokeReason,
  type StorageSchema,
  type UserSettings,
} from "../models/smoke";
import { normalizeAppearance } from "./theme";
import { toDateKey } from "./date";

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

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isIsoDate(value: unknown) {
  return typeof value === "string" && value.trim() !== "" && Number.isFinite(Date.parse(value));
}

function parseOptionalString(value: unknown, field: string, maxLength?: number) {
  if (value === undefined) return undefined;
  if (typeof value !== "string") throw new Error(`${field}格式无效。`);
  if (maxLength !== undefined && value.length > maxLength) throw new Error(`${field}不能超过 ${maxLength} 个字符。`);
  return value;
}

function parseSmokeRecord(value: unknown, index: number): SmokeRecord {
  if (!isObject(value)) throw new Error(`第 ${index + 1} 条记录格式无效。`);
  if (typeof value.id !== "string" || !value.id.trim()) throw new Error(`第 ${index + 1} 条记录 ID 无效。`);
  if (!isIsoDate(value.timestamp)) throw new Error(`第 ${index + 1} 条记录时间格式无效。`);
  if (!isIsoDate(value.createdAt) || !isIsoDate(value.updatedAt)) {
    throw new Error(`第 ${index + 1} 条记录创建或更新时间格式无效。`);
  }
  if (
    value.tarContentMg !== undefined &&
    (typeof value.tarContentMg !== "number" ||
      !Number.isFinite(value.tarContentMg) ||
      value.tarContentMg < 0 ||
      value.tarContentMg > 50)
  ) {
    throw new Error(`第 ${index + 1} 条记录焦油含量应在 0 到 50 mg 之间。`);
  }

  return {
    id: value.id,
    timestamp: value.timestamp as string,
    reasonId: parseOptionalString(value.reasonId, "原因 ID"),
    reasonText: parseOptionalString(value.reasonText, "自定义原因", CUSTOM_REASON_MAX_LENGTH),
    cigaretteName: parseOptionalString(value.cigaretteName, "香烟类别"),
    tarContentMg: value.tarContentMg as number | undefined,
    note: parseOptionalString(value.note, "备注", NOTE_MAX_LENGTH),
    createdAt: value.createdAt as string,
    updatedAt: value.updatedAt as string,
  };
}

function parseSmokeReason(value: unknown, index: number): SmokeReason {
  if (!isObject(value)) throw new Error(`第 ${index + 1} 个原因格式无效。`);
  if (typeof value.id !== "string" || !value.id.trim()) throw new Error(`第 ${index + 1} 个原因 ID 无效。`);
  if (typeof value.label !== "string" || !value.label.trim() || value.label.length > CUSTOM_REASON_MAX_LENGTH) {
    throw new Error(`第 ${index + 1} 个原因名称无效。`);
  }
  if (typeof value.isDefault !== "boolean") throw new Error(`第 ${index + 1} 个原因类型无效。`);
  if (value.isHidden !== undefined && typeof value.isHidden !== "boolean") {
    throw new Error(`第 ${index + 1} 个原因隐藏状态无效。`);
  }
  if (!isIsoDate(value.createdAt)) throw new Error(`第 ${index + 1} 个原因创建时间无效。`);

  return {
    id: value.id,
    label: value.label,
    isDefault: value.isDefault,
    isHidden: value.isHidden as boolean | undefined,
    createdAt: value.createdAt as string,
  };
}

function parseUserSettings(value: unknown): UserSettings {
  if (!isObject(value)) throw new Error("设置数据无效。");
  if (typeof value.targetEnabled !== "boolean") throw new Error("设置数据无效：限额开关格式错误。");
  if (
    value.dailyTarget !== undefined &&
    (typeof value.dailyTarget !== "number" ||
      !Number.isInteger(value.dailyTarget) ||
      value.dailyTarget < 0 ||
      value.dailyTarget > 100)
  ) {
    throw new Error("设置数据无效：每日限额应为 0 到 100 的整数。");
  }
  if (value.firstDayOfWeek !== "monday" && value.firstDayOfWeek !== "sunday") {
    throw new Error("设置数据无效：每周起始日格式错误。");
  }
  if (value.appearance !== undefined && value.appearance !== "light" && value.appearance !== "dark") {
    throw new Error("设置数据无效：外观格式错误。");
  }
  if (!isIsoDate(value.createdAt) || !isIsoDate(value.updatedAt)) {
    throw new Error("设置数据无效：创建或更新时间格式错误。");
  }

  return {
    targetEnabled: value.targetEnabled,
    dailyTarget: value.dailyTarget as number | undefined,
    firstDayOfWeek: value.firstDayOfWeek,
    appearance: normalizeAppearance(value.appearance),
    createdAt: value.createdAt as string,
    updatedAt: value.updatedAt as string,
  };
}

function parseStorageSchema(value: unknown): StorageSchema {
  if (!isObject(value)) throw new Error("导入文件不是有效的数据对象。");
  if (value.version !== 1) {
    if (typeof value.version === "number") throw new Error(`暂不支持版本 ${value.version} 的备份文件。`);
    throw new Error("导入文件缺少有效的版本号。");
  }
  if (!Array.isArray(value.records) || !Array.isArray(value.reasons)) {
    throw new Error("导入文件缺少记录或原因列表。");
  }

  const records = value.records.map(parseSmokeRecord);
  const reasons = value.reasons.map(parseSmokeReason);
  if (new Set(records.map((record) => record.id)).size !== records.length) throw new Error("记录 ID 重复。");
  if (new Set(reasons.map((reason) => reason.id)).size !== reasons.length) throw new Error("原因 ID 重复。");

  return {
    version: 1,
    records,
    reasons,
    settings: parseUserSettings(value.settings),
  };
}

export function validateStorageSchema(value: unknown): value is StorageSchema {
  try {
    parseStorageSchema(value);
    return true;
  } catch {
    return false;
  }
}

export function loadStorage(): { data: StorageSchema; error?: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { data: createDefaultSchema() };
    const parsed = JSON.parse(raw) as unknown;
    return { data: parseStorageSchema(parsed) };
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
  return parseStorageSchema(parsed);
}

export function summarizeImportedData(data: StorageSchema) {
  const dateKeys = data.records.map((record) => toDateKey(record.timestamp)).sort();
  return {
    recordCount: data.records.length,
    reasonCount: data.reasons.length,
    dateRange: dateKeys.length ? `${dateKeys[0]} 至 ${dateKeys[dateKeys.length - 1]}` : "无记录",
  };
}
