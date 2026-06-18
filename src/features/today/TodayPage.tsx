import { useMemo, useState } from "react";
import { AlertTriangle, CirclePlus, Gauge, RotateCcw } from "lucide-react";
import { formatDateZh } from "../../lib/date";
import { buildReasonRank, getPeriodRange, recordsInRange } from "../../lib/stats";
import type { RecordDraft, SmokeRecord } from "../../models/smoke";
import { useSmokeStore } from "../../state/smoke-store-context";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { MetricCard } from "../../components/ui/MetricCard";
import { AnimatedNumber } from "../../components/ui/AnimatedNumber";
import { RecordModal } from "../../components/record/RecordModal";
import { RecordList } from "../../components/record/RecordList";
import { DeleteRecordDialog } from "../../components/record/DeleteRecordDialog";
import { OverLimitDialog } from "../../components/today/OverLimitDialog";
import { dismissOverLimitDialog, loadUiState, shouldShowOverLimitDialog } from "../../lib/ui-state";
import { toDateKey } from "../../lib/date";

export function TodayPage() {
  const store = useSmokeStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<SmokeRecord | undefined>();
  const [deletingRecord, setDeletingRecord] = useState<SmokeRecord | undefined>();
  const [lastAddedId, setLastAddedId] = useState<string | undefined>();
  const [overLimitDialogOpen, setOverLimitDialogOpen] = useState(false);
  const [dismissedOverLimitDateKey, setDismissedOverLimitDateKey] = useState(
    () => loadUiState().overLimitDismissedDateKey,
  );
  const todayRange = useMemo(() => getPeriodRange("day", store.data.settings), [store.data.settings]);
  const todayRecords = useMemo(() => recordsInRange(store.records, todayRange), [store.records, todayRange]);
  const reasonRank = useMemo(() => buildReasonRank(todayRecords), [todayRecords]);
  const target = store.data.settings.targetEnabled ? store.data.settings.dailyTarget : undefined;
  const count = todayRecords.length;
  const remaining = target === undefined ? undefined : target - count;
  const progress = target ? Math.min((count / Math.max(target, 1)) * 100, 140) : 0;
  const progressPercent = Math.min(progress, 100);
  const exceededLimit = target !== undefined && count > target;
  const status = (() => {
    if (target === undefined || remaining === undefined) return "当前未设置每日限额，仅记录。";
    if (remaining < 0) return `今天已超出限额 ${Math.abs(remaining)} 次，建议记录触发原因。`;
    if (remaining === 0) return "今天刚好达到限额，后续记录会进入超出限额。";
    if (remaining <= 2) return `距离今日限额只剩 ${remaining} 次。`;
    return "今天还在限额范围内。";
  })();

  function openCreateModal() {
    setEditingRecord(undefined);
    setModalOpen(true);
  }

  function handleSave(draft: RecordDraft) {
    if (editingRecord) {
      store.updateRecord(editingRecord.id, draft);
    } else {
      const record = store.addRecord(draft);
      setLastAddedId(record.id);
      const todayKey = toDateKey(new Date());
      if (
        target !== undefined &&
        toDateKey(draft.timestamp) === todayKey &&
        shouldShowOverLimitDialog({
          beforeCount: count,
          afterCount: count + 1,
          limit: target,
          dateKey: todayKey,
          dismissedDateKey: dismissedOverLimitDateKey,
        })
      ) {
        setOverLimitDialogOpen(true);
      }
    }
    setModalOpen(false);
  }

  function handleDelete(id: string) {
    setDeletingRecord(store.records.find((record) => record.id === id));
  }

  function undoLastRecord() {
    if (!lastAddedId) return;
    store.deleteRecord(lastAddedId);
    setLastAddedId(undefined);
  }

  return (
    <div className="space-y-5">
      <header className="motion-card flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-app-muted">{formatDateZh(new Date())}</p>
          <h1 className="mt-1 text-3xl font-semibold text-app-ink">今日</h1>
        </div>
        <Button variant="primary" onClick={openCreateModal} className="hidden sm:inline-flex">
          <CirclePlus size={18} />
          记录一次
        </Button>
      </header>

      <Card className="bg-gradient-to-br from-white to-app-soft">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-app-muted">今日已记录</p>
            <div className="mt-2 flex items-end gap-2">
              <AnimatedNumber value={count} className="text-7xl font-semibold leading-none text-app-ink" />
              <span className="pb-2 text-lg font-semibold text-app-muted">次</span>
            </div>
            <p className="mt-3 text-sm text-app-muted">{status}</p>
          </div>
          <div className="min-w-[180px] rounded-lg border border-app-line bg-white/80 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-app-ink">
              <Gauge size={17} />
              今日限额
            </div>
            <p className="text-2xl font-semibold text-app-ink">{target === undefined ? "未设置" : `${target} 次`}</p>
            {target !== undefined ? (
              <div
                className={[
                  "relative mt-4 h-3 overflow-hidden rounded-full",
                  exceededLimit ? "ring-2 ring-red-200" : "",
                ].join(" ")}
                style={{ background: "linear-gradient(90deg, #16a34a 0%, #84cc16 36%, #eab308 70%, #dc2626 100%)" }}
                aria-label={`今日限额进度 ${Math.round(progress)}%`}
              >
                <div
                  className="absolute inset-y-0 right-0 bg-slate-100 transition-[width]"
                  style={{ width: `${100 - progressPercent}%` }}
                />
                {exceededLimit ? <div className="absolute inset-0 bg-red-600/25" /> : null}
              </div>
            ) : null}
          </div>
        </div>
        <Button variant="primary" fullWidth onClick={openCreateModal} className="mt-5 text-base sm:hidden">
          <CirclePlus size={19} />
          记录一次
        </Button>
      </Card>

      {exceededLimit ? (
        <div className="motion-card flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          <AlertTriangle className="mt-0.5 shrink-0 text-app-red" size={18} />
          <div>
            <p className="font-semibold">已超出今日限额</p>
            <p className="mt-1 leading-5">
              今天已记录 {count} 次，超出限额 {count - (target ?? 0)} 次。后续记录建议补充原因和香烟类别，方便复盘。
            </p>
          </div>
        </div>
      ) : null}

      {lastAddedId ? (
        <div className="motion-card flex items-center justify-between gap-3 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-app-teal">
          <span>已保存一条记录。</span>
          <Button variant="ghost" onClick={undoLastRecord} className="text-app-teal">
            <RotateCcw size={16} />
            撤销
          </Button>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard label="剩余额度" value={remaining === undefined ? "无" : Math.max(remaining, 0)} helper="超出限额时会提醒" tone={remaining !== undefined && remaining <= 2 ? "warn" : "good"} />
        <MetricCard label="今日原因" value={reasonRank[0]?.label || "暂无"} helper={reasonRank[0] ? `${reasonRank[0].count} 次 · ${reasonRank[0].percent}%` : "记录后生成"} />
        <MetricCard label="最近记录" value={todayRecords.slice(0, 3).length} helper="可直接编辑或删除" />
        <MetricCard label="限额模式" value={target === undefined ? "关闭" : "开启"} helper="可在我的页面调整" />
      </div>

      <Card id="today-records">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-app-ink">最近记录</h2>
        </div>
        <RecordList
          records={todayRecords.slice(0, 8)}
          emptyText="今天还没有记录。点击“记录一次”即可开始。"
          onEdit={(record) => {
            setEditingRecord(record);
            setModalOpen(true);
          }}
          onDelete={handleDelete}
        />
      </Card>

      <RecordModal
        open={modalOpen}
        record={editingRecord}
        reasons={store.visibleReasons}
        customReasonHistory={store.customReasonHistory}
        cigaretteHistory={store.cigaretteHistory}
        tarHistory={store.tarHistory}
        records={store.records}
        settings={store.data.settings}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
      <DeleteRecordDialog
        record={deletingRecord}
        onClose={() => setDeletingRecord(undefined)}
        onConfirm={(record) => {
          store.deleteRecord(record.id);
          setDeletingRecord(undefined);
          if (lastAddedId === record.id) setLastAddedId(undefined);
        }}
      />
      <OverLimitDialog
        open={overLimitDialogOpen}
        count={count}
        limit={target ?? 0}
        onDismiss={() => {
          const todayKey = toDateKey(new Date());
          dismissOverLimitDialog(todayKey);
          setDismissedOverLimitDateKey(todayKey);
          setOverLimitDialogOpen(false);
        }}
        onViewRecords={() => {
          const todayKey = toDateKey(new Date());
          dismissOverLimitDialog(todayKey);
          setDismissedOverLimitDateKey(todayKey);
          setOverLimitDialogOpen(false);
          requestAnimationFrame(() => document.getElementById("today-records")?.scrollIntoView({ behavior: "smooth" }));
        }}
      />
    </div>
  );
}
