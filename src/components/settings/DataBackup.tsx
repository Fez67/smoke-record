import { Upload } from "lucide-react";
import { downloadTextFile, recordsToCsv } from "../../lib/csv";
import { parseImportedJson, summarizeImportedData } from "../../lib/storage";
import type { StorageSchema } from "../../models/smoke";
import { useState } from "react";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { DataDialog, type DataDialogState } from "./DataDialog";

type DataBackupProps = {
  data: StorageSchema;
  onImport: (data: StorageSchema) => void;
  onClear: () => void;
};

export function DataBackup({ data, onImport, onClear }: DataBackupProps) {
  const [dialog, setDialog] = useState<DataDialogState>(null);

  function exportJson() {
    downloadTextFile(`烟量记录备份-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), "application/json");
  }

  function exportCsv() {
    downloadTextFile(`烟量记录-${new Date().toISOString().slice(0, 10)}.csv`, recordsToCsv(data.records), "text/csv;charset=utf-8");
  }

  async function handleFile(file?: File) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedJson(text);
      setDialog({ type: "import", data: parsed, summary: summarizeImportedData(parsed) });
    } catch (error) {
      setDialog({ type: "error", message: error instanceof Error ? error.message : "导入失败。" });
    }
  }

  function handleClear() {
    setDialog({ type: "clear" });
  }

  return (
    <>
      <Card>
        <h2 className="text-lg font-semibold text-app-ink">数据备份</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Button variant="secondary" onClick={exportJson}>
            导出 JSON
          </Button>
          <Button variant="secondary" onClick={exportCsv}>
            导出 CSV
          </Button>
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-app-line bg-white px-4 py-2.5 text-sm font-semibold text-app-ink transition hover:bg-app-soft">
            <Upload size={17} />
            导入 JSON
            <input type="file" accept="application/json,.json" className="hidden" onChange={(event) => handleFile(event.target.files?.[0])} />
          </label>
          <Button variant="danger" onClick={handleClear}>
            清空全部数据
          </Button>
        </div>
      </Card>
      <DataDialog
        state={dialog}
        onClose={() => setDialog(null)}
        onImport={onImport}
        onClear={onClear}
      />
    </>
  );
}
