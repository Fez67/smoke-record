import { Moon, Sun } from "lucide-react";
import type { Appearance } from "../../models/smoke";

type AppearanceSettingsProps = {
  appearance: Appearance;
  onChange: (appearance: Appearance) => void;
};

const options: Array<{ value: Appearance; label: string; description: string; icon: typeof Sun }> = [
  { value: "light", label: "明亮", description: "当前默认外观", icon: Sun },
  { value: "dark", label: "暗色", description: "适合夜间查看", icon: Moon },
];

export function AppearanceSettings({ appearance, onChange }: AppearanceSettingsProps) {
  return (
    <div className="flex w-full items-center justify-between gap-3 rounded-lg border border-app-line bg-white/80 p-1.5 shadow-hairline backdrop-blur sm:w-auto">
      <span className="pl-2 text-xs font-semibold text-app-muted">外观</span>
      <div className="grid flex-1 grid-cols-2 gap-1 sm:flex-none" role="radiogroup" aria-label="外观风格">
        {options.map((option) => {
          const Icon = option.icon;
          const selected = appearance === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={[
                "flex min-h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold transition sm:min-w-24",
                selected
                  ? "border-app-teal bg-app-soft text-app-ink"
                  : "border-transparent bg-transparent text-app-muted hover:bg-app-soft hover:text-app-ink",
              ].join(" ")}
              title={option.description}
            >
              <Icon size={17} className={selected ? "text-app-teal" : "text-app-muted"} />
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
