import { Pencil, Trash2 } from "lucide-react";
import { formatTimeZh } from "../../lib/date";
import type { SmokeRecord } from "../../models/smoke";
import { Button } from "../ui/Button";

type RecordListItemProps = {
  record: SmokeRecord;
  onEdit: (record: SmokeRecord) => void;
  onDelete: (id: string) => void;
};

export function RecordListItem({ record, onEdit, onDelete }: RecordListItemProps) {
  return (
    <li className="flex items-start justify-between gap-3 rounded-lg border border-app-line bg-white px-3 py-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-app-ink">{formatTimeZh(record.timestamp)}</span>
          <span className="rounded-full bg-app-soft px-2 py-1 text-xs font-semibold text-app-teal">
            {record.reasonText || "未填写"}
          </span>
          {record.cigaretteName ? (
            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-app-muted">
              {record.cigaretteName}
            </span>
          ) : null}
          {record.tarContentMg !== undefined ? (
            <span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">
              焦油 {record.tarContentMg}mg
            </span>
          ) : null}
        </div>
        {record.note ? <p className="mt-2 break-words text-sm leading-5 text-app-muted">{record.note}</p> : null}
      </div>
      <div className="flex shrink-0 gap-2">
        <Button variant="secondary" className="h-11 w-11 p-0" onClick={() => onEdit(record)} aria-label="编辑记录">
          <Pencil size={18} />
        </Button>
        <Button variant="danger" className="h-11 w-11 p-0" onClick={() => onDelete(record.id)} aria-label="删除记录">
          <Trash2 size={18} />
        </Button>
      </div>
    </li>
  );
}
