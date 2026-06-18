import { useState } from "react";
import { Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { splitReasons } from "../../lib/reasons";
import type { SmokeReason } from "../../models/smoke";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

type ReasonManagerProps = {
  reasons: SmokeReason[];
  onAdd: (label: string) => string | undefined;
  onHide: (id: string) => void;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
};

export function ReasonManager({ reasons, onAdd, onHide, onRestore, onDelete }: ReasonManagerProps) {
  const [label, setLabel] = useState("");
  const [error, setError] = useState("");
  const groups = splitReasons(reasons);

  function handleAdd() {
    const nextError = onAdd(label);
    if (nextError) {
      setError(nextError);
      return;
    }
    setLabel("");
    setError("");
  }

  return (
    <Card>
      <h2 className="text-lg font-semibold text-app-ink">原因管理</h2>
      <div className="mt-4 flex gap-2">
        <input
          value={label}
          maxLength={12}
          onChange={(event) => {
            setLabel(event.target.value);
            setError("");
          }}
          placeholder="新增原因"
          className="h-11 min-w-0 flex-1 rounded-lg border border-app-line bg-white px-3 text-sm outline-none transition focus:border-app-teal focus:ring-2 focus:ring-teal-100"
        />
        <Button variant="primary" onClick={handleAdd}>
          <Plus size={17} />
          新增
        </Button>
      </div>
      {error ? <p className="mt-2 text-xs font-semibold text-app-red">{error}</p> : null}
      <div className="mt-4 flex flex-wrap gap-2">
        {[...groups.defaults, ...groups.custom].map((reason) => (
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
      {groups.hidden.length ? (
        <div className="mt-5 border-t border-app-line pt-4">
          <p className="text-xs font-semibold text-app-muted">已隐藏原因</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {groups.hidden.map((reason) => (
              <span
                key={reason.id}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-app-line bg-app-soft px-3 text-sm font-semibold text-app-muted"
              >
                {reason.label}
                <button
                  type="button"
                  onClick={() => onRestore(reason.id)}
                  className="transition hover:text-app-teal"
                  aria-label={`恢复原因 ${reason.label}`}
                >
                  <Eye size={15} />
                </button>
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </Card>
  );
}
