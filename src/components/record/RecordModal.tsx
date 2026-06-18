import { useMemo, useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { toDateTimeInputValue } from "../../lib/date";
import { validateRecordDetails, type RecordDetailErrors } from "../../lib/record-validation";
import { getRecordDetailRequirement } from "../../lib/record-policy";
import type { RecordDraft, SmokeReason, SmokeRecord, UserSettings } from "../../models/smoke";
import { NOTE_MAX_LENGTH } from "../../models/smoke";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { ReasonSelector } from "./ReasonSelector";

type RecordModalProps = {
  open: boolean;
  record?: SmokeRecord;
  reasons: SmokeReason[];
  customReasonHistory: string[];
  cigaretteHistory: string[];
  tarHistory: number[];
  records: SmokeRecord[];
  settings: UserSettings;
  onClose: () => void;
  onSave: (draft: RecordDraft) => void;
};

export function RecordModal({
  open,
  record,
  reasons,
  customReasonHistory,
  cigaretteHistory,
  tarHistory,
  records,
  settings,
  onClose,
  onSave,
}: RecordModalProps) {
  if (!open) return null;
  return (
    <RecordModalContent
      key={record?.id || "new-record"}
      record={record}
      reasons={reasons}
      customReasonHistory={customReasonHistory}
      cigaretteHistory={cigaretteHistory}
      tarHistory={tarHistory}
      records={records}
      settings={settings}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

function RecordModalContent({
  record,
  reasons,
  customReasonHistory,
  cigaretteHistory,
  tarHistory,
  records,
  settings,
  onClose,
  onSave,
}: Omit<RecordModalProps, "open">) {
  const initialValues = useMemo(
    () => ({
      timestamp: toDateTimeInputValue(record?.timestamp || new Date()),
      reasonId: record?.reasonId,
      customReason: record && !record.reasonId ? record.reasonText || "" : "",
      cigaretteName: record?.cigaretteName || "",
      tarContentMg: record?.tarContentMg?.toString() || "",
      note: record?.note || "",
    }),
    [record],
  );
  const [timestamp, setTimestamp] = useState(initialValues.timestamp);
  const [reasonId, setReasonId] = useState<string | undefined>(initialValues.reasonId);
  const [customReason, setCustomReason] = useState(initialValues.customReason);
  const [cigaretteName, setCigaretteName] = useState(initialValues.cigaretteName);
  const [tarContentMg, setTarContentMg] = useState(initialValues.tarContentMg);
  const [note, setNote] = useState(initialValues.note);
  const [errors, setErrors] = useState<RecordDetailErrors>({});
  const requirement = useMemo(
    () =>
      getRecordDetailRequirement({
        records,
        settings,
        draftTimestamp: timestamp,
        editingRecordId: record?.id,
      }),
    [record?.id, records, settings, timestamp],
  );
  const requireDetails = requirement.required;

  const selectedReason = reasons.find((reason) => reason.id === reasonId);
  const title = record ? "编辑记录" : "记录一次";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reasonText = customReason.trim() || selectedReason?.label;
    const latestRequirement = getRecordDetailRequirement({
      records,
      settings,
      draftTimestamp: timestamp,
      editingRecordId: record?.id,
    });
    const validationErrors = validateRecordDetails({ requireDetails: latestRequirement.required, reasonText, note });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;
    onSave({
      timestamp,
      reasonId: selectedReason ? selectedReason.id : undefined,
      reasonText,
      cigaretteName,
      tarContentMg: tarContentMg === "" ? undefined : Number(tarContentMg),
      note,
    });
  }

  return (
    <Modal open title={title} onClose={onClose}>
      <form className="space-y-4" onSubmit={handleSubmit}>
        {requireDetails ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm leading-5 text-red-900">
            这条记录会超出每日限额，原因和备注必须填写。
          </div>
        ) : null}
        <label className="block">
          <span className="text-sm font-semibold text-app-ink">时间</span>
          <input
            type="datetime-local"
            value={timestamp}
            onChange={(event) => setTimestamp(event.target.value)}
            className="mt-2 h-11 w-full rounded-lg border border-app-line bg-white px-3 text-sm outline-none transition focus:border-app-teal focus:ring-2 focus:ring-teal-100"
          />
        </label>
        <ReasonSelector
          reasons={reasons}
          selectedId={reasonId}
          customReason={customReason}
          customReasonHistory={customReasonHistory}
          onSelect={(reason) => {
            setReasonId(reason?.id);
            if (reason) setCustomReason("");
            setErrors((current) => ({ ...current, reason: undefined }));
          }}
          onCustomReasonChange={(value) => {
            setCustomReason(value);
            if (value.trim()) setReasonId(undefined);
            setErrors((current) => ({ ...current, reason: undefined }));
          }}
        />
        {errors.reason ? <p className="-mt-2 text-xs font-semibold text-app-red">{errors.reason}</p> : null}
        <label className="block">
          <span className="text-sm font-semibold text-app-ink">香烟类别</span>
          <input
            value={cigaretteName}
            onChange={(event) => setCigaretteName(event.target.value)}
            placeholder="例如：白利群、七星"
            className="mt-2 h-11 w-full rounded-lg border border-app-line bg-white px-3 text-sm outline-none transition focus:border-app-teal focus:ring-2 focus:ring-teal-100"
          />
        </label>
        {cigaretteHistory.length ? (
          <div>
            <p className="mb-2 text-xs font-semibold text-app-muted">最近使用</p>
            <div className="horizontal-chip-scroll">
              {cigaretteHistory.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setCigaretteName(name)}
                  className={[
                    "min-h-10 shrink-0 whitespace-nowrap rounded-full border px-3 text-sm font-semibold transition",
                    cigaretteName === name
                      ? "border-app-teal bg-app-teal text-white"
                      : "border-app-line bg-white text-app-muted hover:border-teal-200 hover:bg-app-soft hover:text-app-ink",
                  ].join(" ")}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <label className="block">
          <span className="text-sm font-semibold text-app-ink">焦油含量（选填）</span>
          <div className="relative mt-2">
            <input
              type="number"
              inputMode="decimal"
              min={0}
              max={50}
              step={0.1}
              value={tarContentMg}
              onChange={(event) => setTarContentMg(event.target.value)}
              placeholder="例如：10"
              className="h-11 w-full rounded-lg border border-app-line bg-white px-3 pr-12 text-sm outline-none transition focus:border-app-teal focus:ring-2 focus:ring-teal-100"
            />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-app-muted">mg</span>
          </div>
        </label>
        {tarHistory.length ? (
          <div>
            <p className="mb-2 text-xs font-semibold text-app-muted">最近焦油含量</p>
            <div className="horizontal-chip-scroll">
              {tarHistory.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTarContentMg(`${value}`)}
                  className={[
                    "min-h-10 shrink-0 whitespace-nowrap rounded-full border px-3 text-sm font-semibold transition",
                    Number(tarContentMg) === value
                      ? "border-app-teal bg-app-teal text-white"
                      : "border-app-line bg-white text-app-muted hover:border-teal-200 hover:bg-app-soft hover:text-app-ink",
                  ].join(" ")}
                >
                  {value}mg
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <label className="block">
          <span className="flex items-center justify-between gap-3 text-sm font-semibold text-app-ink">
            <span>备注</span>
            <span className="text-xs font-normal text-app-muted">
              {note.length}/{NOTE_MAX_LENGTH}
            </span>
          </span>
          <textarea
            value={note}
            maxLength={NOTE_MAX_LENGTH}
            onChange={(event) => {
              setNote(event.target.value);
              setErrors((current) => ({ ...current, note: undefined }));
            }}
            placeholder={requireDetails ? "必填，请记录当时场景" : "可选，记录当时场景"}
            rows={3}
            className={[
              "mt-2 w-full resize-none rounded-lg border bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-teal-100",
              errors.note ? "border-red-300 focus:border-app-red" : "border-app-line focus:border-app-teal",
            ].join(" ")}
          />
          {errors.note ? <span className="mt-1 block text-xs font-semibold text-app-red">{errors.note}</span> : null}
        </label>
        <div className="sticky bottom-0 z-10 -mx-1 grid grid-cols-2 gap-3 border-t border-app-line bg-white/96 px-1 pb-1 pt-3 backdrop-blur">
          <Button variant="secondary" onClick={onClose}>
            取消
          </Button>
          <Button type="submit" variant="primary">
            <Save size={17} />
            保存
          </Button>
        </div>
      </form>
    </Modal>
  );
}
