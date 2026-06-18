import type { SmokeReason } from "../../models/smoke";
import { CUSTOM_REASON_MAX_LENGTH } from "../../models/smoke";

type ReasonSelectorProps = {
  reasons: SmokeReason[];
  selectedId?: string;
  customReason: string;
  customReasonHistory: string[];
  onSelect: (reason?: SmokeReason) => void;
  onCustomReasonChange: (value: string) => void;
};

export function ReasonSelector({
  reasons,
  selectedId,
  customReason,
  customReasonHistory,
  onSelect,
  onCustomReasonChange,
}: ReasonSelectorProps) {
  return (
    <div className="space-y-3">
      <div>
        <p className="mb-2 text-xs font-semibold text-app-muted">常见原因</p>
        <div className="horizontal-chip-scroll">
          {reasons.map((reason) => (
            <button
              key={reason.id}
              type="button"
              onClick={() => onSelect(reason)}
              className={[
                "min-h-10 shrink-0 whitespace-nowrap rounded-full border px-3 text-sm font-semibold transition",
                selectedId === reason.id
                  ? "border-app-teal bg-app-teal text-white"
                  : "border-app-line bg-white text-app-muted hover:border-teal-200 hover:bg-app-soft hover:text-app-ink",
              ].join(" ")}
            >
              {reason.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onSelect(undefined)}
            className="min-h-10 shrink-0 whitespace-nowrap rounded-full border border-app-line bg-white px-3 text-sm font-semibold text-app-muted transition hover:bg-app-soft"
          >
            不填写
          </button>
        </div>
      </div>
      {customReasonHistory.length ? (
        <div>
          <p className="mb-2 text-xs font-semibold text-app-muted">最近自定义</p>
          <div className="horizontal-chip-scroll">
            {customReasonHistory.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => onCustomReasonChange(label)}
                className={[
                "min-h-10 shrink-0 whitespace-nowrap rounded-full border px-3 text-sm font-semibold transition",
                  !selectedId && customReason === label
                    ? "border-app-teal bg-app-teal text-white"
                    : "border-app-line bg-white text-app-muted hover:border-teal-200 hover:bg-app-soft hover:text-app-ink",
                ].join(" ")}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <label className="block">
        <span className="flex items-center justify-between gap-3 text-sm font-semibold text-app-ink">
          <span>自定义原因</span>
          <span className="text-xs font-normal text-app-muted">
            {customReason.length}/{CUSTOM_REASON_MAX_LENGTH}
          </span>
        </span>
        <input
          value={customReason}
          maxLength={CUSTOM_REASON_MAX_LENGTH}
          onChange={(event) => onCustomReasonChange(event.target.value)}
          placeholder="例如：开会后、等车时"
          className="mt-2 h-11 w-full rounded-lg border border-app-line bg-white px-3 text-sm outline-none transition focus:border-app-teal focus:ring-2 focus:ring-teal-100"
        />
      </label>
    </div>
  );
}
