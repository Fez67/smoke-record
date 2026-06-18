import { describe, expect, it } from "vitest";
import { validateRecordDetails } from "./record-validation";

describe("validateRecordDetails", () => {
  it("allows an incomplete record before the limit is exceeded", () => {
    expect(validateRecordDetails({ requireDetails: false, reasonText: "", note: "" })).toEqual({});
  });

  it("requires both reason and note after the limit", () => {
    expect(validateRecordDetails({ requireDetails: true, reasonText: "", note: "" })).toEqual({
      reason: "超出限额后必须填写原因。",
      note: "超出限额后必须填写备注。",
    });
  });

  it("accepts a complete record after the limit", () => {
    expect(
      validateRecordDetails({
        requireDetails: true,
        reasonText: "开会后",
        note: "连续会议后感到焦躁。",
      }),
    ).toEqual({});
  });
});
