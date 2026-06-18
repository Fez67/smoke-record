import { useMemo, useState } from "react";
import { DayDetail } from "../../components/calendar/DayDetail";
import { MonthCalendar } from "../../components/calendar/MonthCalendar";
import { ActivityHeatmap } from "../../components/calendar/ActivityHeatmap";
import { RecordModal } from "../../components/record/RecordModal";
import { DeleteRecordDialog } from "../../components/record/DeleteRecordDialog";
import { countByDate, getPeriodRange, recordsInRange } from "../../lib/stats";
import type { RecordDraft, SmokeRecord } from "../../models/smoke";
import { useSmokeStore } from "../../state/smoke-store-context";
import { getCalendarGridRange } from "../../lib/calendar-grid";

export function CalendarPage() {
  const store = useSmokeStore();
  const [month, setMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [editingRecord, setEditingRecord] = useState<SmokeRecord | undefined>();
  const [deletingRecord, setDeletingRecord] = useState<SmokeRecord | undefined>();
  const [modalOpen, setModalOpen] = useState(false);
  const monthRange = useMemo(
    () => getCalendarGridRange(month, store.data.settings.firstDayOfWeek),
    [month, store.data.settings.firstDayOfWeek],
  );
  const selectedRange = useMemo(() => getPeriodRange("day", store.data.settings, selectedDate), [store.data.settings, selectedDate]);
  const monthRecords = useMemo(() => recordsInRange(store.records, monthRange), [store.records, monthRange]);
  const selectedRecords = useMemo(() => recordsInRange(store.records, selectedRange), [store.records, selectedRange]);
  const counts = useMemo(() => countByDate(monthRecords), [monthRecords]);

  function handleSave(draft: RecordDraft) {
    if (editingRecord) store.updateRecord(editingRecord.id, draft);
    setModalOpen(false);
  }

  function handleDelete(id: string) {
    setDeletingRecord(store.records.find((record) => record.id === id));
  }

  return (
    <div className="space-y-5">
      <header className="motion-card">
        <p className="text-sm font-semibold text-app-muted">按日期复盘</p>
        <h1 className="mt-1 text-3xl font-semibold text-app-ink">日历</h1>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
        <MonthCalendar
          month={month}
          selectedDate={selectedDate}
          counts={counts}
          settings={store.data.settings}
          onMonthChange={setMonth}
          onSelectDate={(date) => {
            setSelectedDate(date);
            if (date.getMonth() !== month.getMonth() || date.getFullYear() !== month.getFullYear()) {
              setMonth(new Date(date.getFullYear(), date.getMonth(), 1));
            }
          }}
        />
        <DayDetail
          date={selectedDate}
          records={selectedRecords}
          settings={store.data.settings}
          onEdit={(record) => {
            setEditingRecord(record);
            setModalOpen(true);
          }}
          onDelete={handleDelete}
        />
      </div>

      <ActivityHeatmap records={store.records} settings={store.data.settings} />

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
        }}
      />
    </div>
  );
}
