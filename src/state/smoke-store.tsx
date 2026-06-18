import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import type { RecordDraft, SmokeReason, SmokeRecord, StorageSchema, UserSettings } from "../models/smoke";
import {
  CUSTOM_REASON_HISTORY_LIMIT,
  CUSTOM_REASON_MAX_LENGTH,
  DEFAULT_REASON_LABELS,
  NOTE_MAX_LENGTH,
  TAR_HISTORY_LIMIT,
} from "../models/smoke";
import { createId } from "../lib/ids";
import { createDefaultSchema, loadStorage, saveStorage } from "../lib/storage";
import { applyAppearance, normalizeAppearance } from "../lib/theme";

type StoreContextValue = {
  data: StorageSchema;
  records: SmokeRecord[];
  visibleReasons: SmokeReason[];
  customReasonHistory: string[];
  cigaretteHistory: string[];
  tarHistory: number[];
  storageMessage?: string;
  addRecord: (draft: RecordDraft) => SmokeRecord;
  updateRecord: (id: string, draft: RecordDraft) => void;
  deleteRecord: (id: string) => void;
  addReason: (label: string) => void;
  hideReason: (id: string) => void;
  deleteReason: (id: string) => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
  replaceData: (data: StorageSchema) => void;
  clearData: () => void;
  dismissStorageMessage: () => void;
};

const SmokeStoreContext = createContext<StoreContextValue | null>(null);

function normalizeDraft(draft: RecordDraft): RecordDraft {
  return {
    timestamp: new Date(draft.timestamp).toISOString(),
    reasonId: draft.reasonId || undefined,
    reasonText: draft.reasonText?.trim().slice(0, CUSTOM_REASON_MAX_LENGTH) || undefined,
    cigaretteName: draft.cigaretteName?.trim() || undefined,
    tarContentMg:
      draft.tarContentMg !== undefined && Number.isFinite(draft.tarContentMg)
        ? Math.max(0, Math.min(50, draft.tarContentMg))
        : undefined,
    note: draft.note?.trim().slice(0, NOTE_MAX_LENGTH) || undefined,
  };
}

export function SmokeStoreProvider({ children }: PropsWithChildren) {
  const [loaded] = useState(() => loadStorage());
  const [data, setData] = useState<StorageSchema>(loaded.data);
  const [storageMessage, setStorageMessage] = useState<string | undefined>(loaded.error);

  useEffect(() => {
    const error = saveStorage(data);
    if (error) queueMicrotask(() => setStorageMessage(error));
  }, [data]);

  useEffect(() => {
    applyAppearance(normalizeAppearance(data.settings.appearance));
  }, [data.settings.appearance]);

  const records = useMemo(
    () => data.records.slice().sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [data.records],
  );

  const visibleReasons = useMemo(
    () => data.reasons.filter((reason) => !reason.isHidden).sort((a, b) => Number(b.isDefault) - Number(a.isDefault)),
    [data.reasons],
  );

  const customReasonHistory = useMemo(() => {
    const defaultLabels = new Set(DEFAULT_REASON_LABELS);
    const recentRecords = data.records
      .slice()
      .sort((a, b) => (b.createdAt || b.timestamp).localeCompare(a.createdAt || a.timestamp));
    const labels: string[] = [];
    for (const record of recentRecords) {
      const label = record.reasonText?.trim();
      if (!record.reasonId && label && !defaultLabels.has(label) && !labels.includes(label)) {
        labels.push(label);
      }
      if (labels.length >= CUSTOM_REASON_HISTORY_LIMIT) break;
    }
    return labels;
  }, [data.records]);

  const cigaretteHistory = useMemo(() => {
    const names: string[] = [];
    for (const record of records) {
      const name = record.cigaretteName?.trim();
      if (name && !names.includes(name)) names.push(name);
      if (names.length >= 5) break;
    }
    return names;
  }, [records]);

  const tarHistory = useMemo(() => {
    const values: number[] = [];
    for (const record of records) {
      const value = record.tarContentMg;
      if (value !== undefined && !values.includes(value)) values.push(value);
      if (values.length >= TAR_HISTORY_LIMIT) break;
    }
    return values;
  }, [records]);

  const addRecord = useCallback((draft: RecordDraft) => {
    const clean = normalizeDraft(draft);
    const now = new Date().toISOString();
    const record: SmokeRecord = {
      id: createId("record"),
      timestamp: clean.timestamp,
      reasonId: clean.reasonId,
      reasonText: clean.reasonText,
      cigaretteName: clean.cigaretteName,
      tarContentMg: clean.tarContentMg,
      note: clean.note,
      createdAt: now,
      updatedAt: now,
    };
    setData((current) => ({ ...current, records: [record, ...current.records] }));
    return record;
  }, []);

  const updateRecord = useCallback((id: string, draft: RecordDraft) => {
    const clean = normalizeDraft(draft);
    const updatedAt = new Date().toISOString();
    setData((current) => ({
      ...current,
      records: current.records.map((record) =>
        record.id === id
          ? {
              ...record,
              timestamp: clean.timestamp,
              reasonId: clean.reasonId,
              reasonText: clean.reasonText,
              cigaretteName: clean.cigaretteName,
              tarContentMg: clean.tarContentMg,
              note: clean.note,
              updatedAt,
            }
          : record,
      ),
    }));
  }, []);

  const deleteRecord = useCallback((id: string) => {
    setData((current) => ({ ...current, records: current.records.filter((record) => record.id !== id) }));
  }, []);

  const addReason = useCallback((label: string) => {
    const clean = label.trim();
    if (!clean) return;
    const reason: SmokeReason = {
      id: createId("reason"),
      label: clean,
      isDefault: false,
      createdAt: new Date().toISOString(),
    };
    setData((current) => ({ ...current, reasons: [...current.reasons, reason] }));
  }, []);

  const hideReason = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      reasons: current.reasons.map((reason) => (reason.id === id ? { ...reason, isHidden: true } : reason)),
    }));
  }, []);

  const deleteReason = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      reasons: current.reasons.filter((reason) => reason.id !== id || reason.isDefault),
    }));
  }, []);

  const updateSettings = useCallback((settings: Partial<UserSettings>) => {
    setData((current) => ({
      ...current,
      settings: {
        ...current.settings,
        ...settings,
        updatedAt: new Date().toISOString(),
      },
    }));
  }, []);

  const replaceData = useCallback((nextData: StorageSchema) => {
    setData(nextData);
    setStorageMessage("数据导入完成。");
  }, []);

  const clearData = useCallback(() => {
    setData(createDefaultSchema());
    setStorageMessage("全部数据已清空。");
  }, []);

  const dismissStorageMessage = useCallback(() => setStorageMessage(undefined), []);

  const value = useMemo(
    () => ({
      data,
      records,
      visibleReasons,
      customReasonHistory,
      cigaretteHistory,
      tarHistory,
      storageMessage,
      addRecord,
      updateRecord,
      deleteRecord,
      addReason,
      hideReason,
      deleteReason,
      updateSettings,
      replaceData,
      clearData,
      dismissStorageMessage,
    }),
    [
      addReason,
      addRecord,
      clearData,
      customReasonHistory,
      cigaretteHistory,
      tarHistory,
      data,
      deleteReason,
      deleteRecord,
      dismissStorageMessage,
      hideReason,
      records,
      replaceData,
      storageMessage,
      updateRecord,
      updateSettings,
      visibleReasons,
    ],
  );

  return <SmokeStoreContext.Provider value={value}>{children}</SmokeStoreContext.Provider>;
}

export function useSmokeStore() {
  const context = useContext(SmokeStoreContext);
  if (!context) throw new Error("useSmokeStore must be used inside SmokeStoreProvider");
  return context;
}
