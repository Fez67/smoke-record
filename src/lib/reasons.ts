import type { SmokeReason } from "../models/smoke";
import { CUSTOM_REASON_MAX_LENGTH } from "../models/smoke";

export function validateNewReason(label: string, reasons: SmokeReason[]) {
  const clean = label.trim();
  if (!clean) return "请输入原因名称。";
  if (clean.length > CUSTOM_REASON_MAX_LENGTH) return `原因最多 ${CUSTOM_REASON_MAX_LENGTH} 个字符。`;
  if (reasons.some((reason) => reason.label.trim() === clean)) return "该原因已存在。";
  return undefined;
}

export function splitReasons(reasons: SmokeReason[]) {
  return {
    defaults: reasons.filter((reason) => reason.isDefault && !reason.isHidden),
    custom: reasons.filter((reason) => !reason.isDefault && !reason.isHidden),
    hidden: reasons.filter((reason) => reason.isHidden),
  };
}
