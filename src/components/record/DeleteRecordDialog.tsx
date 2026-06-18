import { Trash2 } from "lucide-react";
import { formatDateZh, formatTimeZh } from "../../lib/date";
import type { SmokeRecord } from "../../models/smoke";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

type DeleteRecordDialogProps = {
  record?: SmokeRecord;
  onClose: () => void;
  onConfirm: (record: SmokeRecord) => void;
};

export function DeleteRecordDialog({ record, onClose, onConfirm }: DeleteRecordDialogProps) {
  return (
    <Modal open={Boolean(record)} title="删除记录" onClose={onClose}>
      {record ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 text-app-red">
              <Trash2 size={19} />
            </span>
            <div>
              <p className="text-sm font-semibold text-red-900">确认删除这条记录？</p>
              <p className="mt-1 text-sm leading-5 text-red-900">删除后无法恢复，统计和日历数据也会同步更新。</p>
            </div>
          </div>

          <div className="rounded-lg border border-app-line bg-app-soft/50 p-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-sm font-semibold text-app-ink">{formatDateZh(new Date(record.timestamp))}</span>
              <span className="text-sm font-semibold text-app-teal">{formatTimeZh(record.timestamp)}</span>
            </div>
            <p className="mt-2 text-sm text-app-muted">
              {record.reasonText || "未填写原因"}
              {record.cigaretteName ? ` · ${record.cigaretteName}` : ""}
              {record.tarContentMg !== undefined ? ` · 焦油 ${record.tarContentMg}mg` : ""}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={onClose}>
              取消
            </Button>
            <Button variant="danger" onClick={() => onConfirm(record)}>
              <Trash2 size={17} />
              确认删除
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
