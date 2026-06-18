import { describe, expect, it } from "vitest";
import { createDefaultSchema, parseImportedJson, summarizeImportedData } from "./storage";

function serializedSchema(mutator?: (schema: ReturnType<typeof createDefaultSchema>) => void) {
  const schema = createDefaultSchema();
  schema.records.push({
    id: "record_1",
    timestamp: "2026-06-18T08:00:00.000Z",
    reasonText: "饭后",
    cigaretteName: "七星10",
    tarContentMg: 10,
    note: "测试记录",
    createdAt: "2026-06-18T08:00:00.000Z",
    updatedAt: "2026-06-18T08:00:00.000Z",
  });
  mutator?.(schema);
  return JSON.stringify(schema);
}

describe("parseImportedJson", () => {
  it("accepts a valid V1 backup and normalizes missing appearance", () => {
    const text = serializedSchema((schema) => {
      delete schema.settings.appearance;
    });

    expect(parseImportedJson(text).settings.appearance).toBe("light");
  });

  it("rejects invalid record timestamps", () => {
    const text = serializedSchema((schema) => {
      schema.records[0].timestamp = "not-a-date";
    });

    expect(() => parseImportedJson(text)).toThrow("记录时间格式无效");
  });

  it("rejects duplicate record IDs", () => {
    const text = serializedSchema((schema) => {
      schema.records.push({ ...schema.records[0], timestamp: "2026-06-18T09:00:00.000Z" });
    });

    expect(() => parseImportedJson(text)).toThrow("记录 ID 重复");
  });

  it("rejects invalid settings", () => {
    const parsed = JSON.parse(serializedSchema());
    parsed.settings.firstDayOfWeek = "friday";

    expect(() => parseImportedJson(JSON.stringify(parsed))).toThrow("设置数据无效");
  });

  it("rejects unsupported future versions", () => {
    const parsed = JSON.parse(serializedSchema());
    parsed.version = 2;

    expect(() => parseImportedJson(JSON.stringify(parsed))).toThrow("暂不支持版本 2");
  });

  it("rejects out-of-range tar values and overlong notes", () => {
    const invalidTar = serializedSchema((schema) => {
      schema.records[0].tarContentMg = 51;
    });
    const invalidNote = serializedSchema((schema) => {
      schema.records[0].note = "测".repeat(201);
    });

    expect(() => parseImportedJson(invalidTar)).toThrow("焦油含量");
    expect(() => parseImportedJson(invalidNote)).toThrow("备注");
  });

  it("summarizes a valid import before confirmation", () => {
    const data = parseImportedJson(serializedSchema());

    expect(summarizeImportedData(data)).toEqual({
      recordCount: 1,
      reasonCount: 8,
      dateRange: "2026-06-18 至 2026-06-18",
    });
  });
});
