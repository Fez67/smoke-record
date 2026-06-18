import { formatTimeZh, toDateKey } from "./date";
import type { SmokeRecord } from "../models/smoke";

function escapeCsv(value: string | number | undefined) {
  const text = `${value ?? ""}`;
  if (/[",\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export function recordsToCsv(records: SmokeRecord[]) {
  const headers = ["日期", "时间", "原因", "香烟类别", "焦油含量(mg)", "备注", "创建时间", "更新时间"];
  const rows = records
    .slice()
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .map((record) => [
      toDateKey(record.timestamp),
      formatTimeZh(record.timestamp),
      record.reasonText || "未填写",
      record.cigaretteName || "",
      record.tarContentMg,
      record.note,
      record.createdAt,
      record.updatedAt,
    ]);
  return [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
}

export function downloadTextFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
