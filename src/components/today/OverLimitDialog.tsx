import { AlertTriangle } from "lucide-react";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

type OverLimitDialogProps = {
  open: boolean;
  count: number;
  limit: number;
  onDismiss: () => void;
  onViewRecords: () => void;
};

export function OverLimitDialog({ open, count, limit, onDismiss, onViewRecords }: OverLimitDialogProps) {
  return (
    <Modal open={open} title="已超出今日限额" onClose={onDismiss}>
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3">
          <AlertTriangle className="mt-0.5 shrink-0 text-app-red" size={20} />
          <div>
            <p className="text-sm font-semibold text-red-900">
              今日已记录 {count} 次，超出限额 {Math.max(count - limit, 0)} 次。
            </p>
            <p className="mt-1 text-sm leading-5 text-red-900">建议回看触发原因，后续记录需要填写原因和备注。</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onDismiss}>
            知道了
          </Button>
          <Button variant="primary" onClick={onViewRecords}>
            查看今日记录
          </Button>
        </div>
      </div>
    </Modal>
  );
}
