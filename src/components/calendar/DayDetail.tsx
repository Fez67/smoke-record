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
    <Card className="flex h-[400px] min-h-0 flex-col lg:h-[540px]">
      <div className="mb-4 flex shrink-0 items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-app-muted">{formatDateZh(date)}</p>
          <h3 className="mt-1 text-2xl font-semibold text-app-ink">{count} 次</h3>
        </div>
        <span className="rounded-full bg-app-soft px-3 py-1 text-xs font-semibold text-app-teal">{status}</span>
      </div>
      <div className="mb-2 flex shrink-0 items-center justify-between gap-3">
        <h4 className="text-sm font-semibold text-app-ink">记录显示</h4>
        <span className="text-xs text-app-muted">{count ? "上下滑动查看更多" : "暂无记录"}</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
        <RecordList records={records} emptyText="这一天没有记录。" onEdit={onEdit} onDelete={onDelete} />
      </div>
    </Card>
  );
}
