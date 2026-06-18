import { createContext, useContext } from "react";
import type { RecordDraft, SmokeReason, SmokeRecord, StorageSchema, UserSettings } from "../models/smoke";

export type StoreContextValue = {
  data: StorageSchema;
  records: SmokeRecord[];
  allReasons: SmokeReason[];
  visibleReasons: SmokeReason[];
  customReasonHistory: string[];
  cigaretteHistory: string[];
  tarHistory: number[];
  storageMessage?: string;
  addRecord: (draft: RecordDraft) => SmokeRecord;
  updateRecord: (id: string, draft: RecordDraft) => void;
  deleteRecord: (id: string) => void;
  addReason: (label: string) => string | undefined;
  hideReason: (id: string) => void;
  restoreReason: (id: string) => void;
  deleteReason: (id: string) => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
  replaceData: (data: StorageSchema) => void;
  clearData: () => void;
  dismissStorageMessage: () => void;
};

export const SmokeStoreContext = createContext<StoreContextValue | null>(null);

export function useSmokeStore() {
  const context = useContext(SmokeStoreContext);
  if (!context) throw new Error("useSmokeStore must be used inside SmokeStoreProvider");
  return context;
}
