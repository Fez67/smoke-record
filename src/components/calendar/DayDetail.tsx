import { formatDateZh } from "../../lib/date";
import type { SmokeRecord, UserSettings } from "../../models/smoke";
import { Card } from "../ui/Card";
import { RecordList } from "../record/RecordList";

type DayDetailProps = {
  date: Date;
  records: SmokeRecord[];
  settings: UserSettings;
  onEdit: (record: SmokeRecord) => void;
  onDelete: (id: string) => void;
};

export function DayDetail({ date, records, settings, onEdit, onDelete }: DayDetailProps) {
  const count = records.length;
  const target = settings.targetEnabled ? settings.dailyTarget : undefined;
  const status =
    target === undefined ? "未设置限额" : count <= target ? `在限额内，还可记录 ${target - count} 次` : `超出限额 ${count - target} 次`;

  return (
    <Card>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-app-muted">{formatDateZh(date)}</p>
          <h3 className="mt-1 text-2xl font-semibold text-app-ink">{count} 次</h3>
        </div>
        <span className="rounded-full bg-app-soft px-3 py-1 text-xs font-semibold text-app-teal">{status}</span>
      </div>
      <RecordList records={records} emptyText="这一天没有记录。" onEdit={onEdit} onDelete={onDelete} />
    </Card>
  );
}
