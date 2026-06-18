import { useState } from "react";
import { EyeOff, Plus, Trash2 } from "lucide-react";
import type { SmokeReason } from "../../models/smoke";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

type ReasonManagerProps = {
  reasons: SmokeReason[];
  onAdd: (label: string) => void;
  onHide: (id: string) => void;
  onDelete: (id: string) => void;
};

export function ReasonManager({ reasons, onAdd, onHide, onDelete }: ReasonManagerProps) {
  const [label, setLabel] = useState("");

  function handleAdd() {
    if (!label.trim()) return;
    onAdd(label);
    setLabel("");
  }

  return (
    <Card>
      <h2 className="text-lg font-semibold text-app-ink">原因管理</h2>
      <div className="mt-4 flex gap-2">
        <input
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          placeholder="新增原因"
          className="h-11 min-w-0 flex-1 rounded-lg border border-app-line bg-white px-3 text-sm outline-none transition focus:border-app-teal focus:ring-2 focus:ring-teal-100"
        />
        <Button variant="primary" onClick={handleAdd}>
          <Plus size={17} />
          新增
        </Button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {reasons.map((reason) => (
          <span key={reason.id} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-app-line bg-white px-3 text-sm font-semibold text-app-ink">
            {reason.label}
            <button
              type="button"
              onClick={() => (reason.isDefault ? onHide(reason.id) : onDelete(reason.id))}
              className="text-app-muted transition hover:text-app-red"
              aria-label={reason.isDefault ? "隐藏默认原因" : "删除自定义原因"}
            >
              {reason.isDefault ? <EyeOff size={15} /> : <Trash2 size={15} />}
            </button>
          </span>
        ))}
      </div>
    </Card>
  );
}
