type RecordDetailsInput = {
  requireDetails: boolean;
  reasonText?: string;
  note?: string;
};

export type RecordDetailErrors = {
  reason?: string;
  note?: string;
};

export function validateRecordDetails(input: RecordDetailsInput): RecordDetailErrors {
  if (!input.requireDetails) return {};
  const errors: RecordDetailErrors = {};
  if (!input.reasonText?.trim()) errors.reason = "超出限额后必须填写原因。";
  if (!input.note?.trim()) errors.note = "超出限额后必须填写备注。";
  return errors;
}
