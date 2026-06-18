import { AlertTriangle, DatabaseBackup, Trash2 } from "lucide-react";
import type { StorageSchema } from "../../models/smoke";
import type { summarizeImportedData } from "../../lib/storage";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

type ImportSummary = ReturnType<typeof summarizeImportedData>;

export type DataDialogState =
  | { type: "import"; data: StorageSchema; summary: ImportSummary }
  | { type: "error"; message: string }
  | { type: "clear" }
  | null;

type DataDialogProps = {
  state: DataDialogState;
  onClose: () => void;
  onImport: (data: StorageSchema) => void;
  onClear: () => void;
};

export function DataDialog({ state, onClose, onImport, onClear }: DataDialogProps) {
  if (!state) return null;

  if (state.type === "error") {
    return (
      <Modal open title="导入失败" onClose={onClose}>
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-900">
            <AlertTriangle className="mt-0.5 shrink-0 text-app-red" size={19} />
            <p>{state.message}</p>
          </div>
          <Button variant="primary" fullWidth onClick={onClose}>知道了</Button>
        </div>
      </Modal>
    );
  }

  if (state.type === "clear") {
    return (
      <Modal open title="清空全部数据" onClose={onClose} closeOnBackdrop={false}>
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3">
            <Trash2 className="mt-0.5 shrink-0 text-app-red" size={19} />
            <div>
              <p className="text-sm font-semibold text-red-900">记录、原因和设置都将恢复为默认状态。</p>
              <p className="mt-1 text-sm leading-5 text-red-900">此操作无法撤销，建议先导出 JSON 备份。</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={onClose}>取消</Button>
            <Button
              variant="danger"
              onClick={() => {
                onClear();
                onClose();
              }}
            >
              确认清空
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open title="导入数据备份" onClose={onClose} closeOnBackdrop={false}>
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <DatabaseBackup className="mt-0.5 shrink-0 text-app-amber" size={19} />
          <div>
            <p className="text-sm font-semibold text-amber-900">导入会覆盖当前浏览器中的全部数据。</p>
            <p className="mt-1 text-sm leading-5 text-amber-900">确认文件内容后再继续。</p>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-3 rounded-lg border border-app-line bg-app-soft/50 p-3 text-sm">
          <div><dt className="text-app-muted">记录数量</dt><dd className="mt-1 font-semibold text-app-ink">{state.summary.recordCount}</dd></div>
          <div><dt className="text-app-muted">原因数量</dt><dd className="mt-1 font-semibold text-app-ink">{state.summary.reasonCount}</dd></div>
          <div className="col-span-2"><dt className="text-app-muted">记录日期范围</dt><dd className="mt-1 font-semibold text-app-ink">{state.summary.dateRange}</dd></div>
        </dl>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onClose}>取消</Button>
          <Button
            variant="primary"
            onClick={() => {
              onImport(state.data);
              onClose();
            }}
          >
            确认导入
          </Button>
        </div>
      </div>
    </Modal>
  );
}
