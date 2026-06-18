import { Activity, HeartPulse, ShieldAlert, Stethoscope } from "lucide-react";
import { useRef, type KeyboardEvent } from "react";
import type { HealthStatus } from "../../lib/limit-recommendation";

type HealthStatusSelectorProps = {
  value: HealthStatus;
  onChange: (value: HealthStatus) => void;
};

const options: Array<{
  value: HealthStatus;
  label: string;
  description: string;
  icon: typeof Activity;
}> = [
  { value: "good", label: "总体良好", description: "目前没有明显健康问题", icon: HeartPulse },
  { value: "minor", label: "偶有异常", description: "偶有不适或体检指标异常", icon: Activity },
  { value: "chronic", label: "慢性问题", description: "已有持续性的慢性健康问题", icon: Stethoscope },
  { value: "serious", label: "严重问题", description: "存在需要持续治疗的严重情况", icon: ShieldAlert },
];

export function HealthStatusSelector({ value, onChange }: HealthStatusSelectorProps) {
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const nextIndex = (index + direction + options.length) % options.length;
    onChange(options[nextIndex].value);
    optionRefs.current[nextIndex]?.focus();
  }

  return (
    <div>
      <p className="text-sm font-semibold text-app-ink">目前身体健康情况</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="目前身体健康情况">
        {options.map((option, index) => {
          const Icon = option.icon;
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              ref={(element) => {
                optionRefs.current[index] = element;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(option.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={[
                "flex min-h-[72px] items-start gap-3 rounded-lg border p-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-app-teal",
                selected
                  ? "border-app-teal bg-app-soft text-app-ink ring-1 ring-teal-100"
                  : "border-app-line bg-white text-app-muted hover:border-teal-200 hover:bg-app-soft/50",
              ].join(" ")}
            >
              <span
                className={[
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                  selected ? "bg-app-teal text-white" : "bg-app-soft text-app-teal",
                ].join(" ")}
              >
                <Icon size={18} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{option.label}</span>
                <span className="mt-1 block text-xs leading-5 text-app-muted">{option.description}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
