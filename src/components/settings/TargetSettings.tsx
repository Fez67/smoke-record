import { useState } from "react";
import { Sparkles } from "lucide-react";
import type { UserSettings } from "../../models/smoke";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { LimitRecommendationModal } from "./LimitRecommendationModal";

type TargetSettingsProps = {
  settings: UserSettings;
  onChange: (settings: Partial<UserSettings>) => void;
};

export function TargetSettings({ settings, onChange }: TargetSettingsProps) {
  const [recommendationOpen, setRecommendationOpen] = useState(false);

  return (
    <>
      <Card>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-app-ink">限额设置</h2>
          <Button variant="secondary" onClick={() => setRecommendationOpen(true)}>
            <Sparkles size={17} />
            减量计划建议
          </Button>
        </div>
        <div className="mt-4 space-y-4">
        <label className="flex items-center justify-between gap-4 rounded-lg border border-app-line bg-app-soft/50 p-3">
          <span>
            <span className="block text-sm font-semibold text-app-ink">启用每日限额</span>
            <span className="block text-xs text-app-muted">关闭后仅记录，不判断是否超出限额。</span>
          </span>
          <input
            type="checkbox"
            checked={settings.targetEnabled}
            onChange={(event) => onChange({ targetEnabled: event.target.checked })}
            className="h-5 w-5 accent-app-teal"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-app-ink">每日限额数量</span>
          <input
            type="number"
            min={0}
            value={settings.dailyTarget ?? 0}
            onChange={(event) => onChange({ dailyTarget: Math.max(0, Number(event.target.value)) })}
            disabled={!settings.targetEnabled}
            className="mt-2 h-11 w-full rounded-lg border border-app-line bg-white px-3 text-sm outline-none transition focus:border-app-teal focus:ring-2 focus:ring-teal-100 disabled:bg-slate-50 disabled:text-app-muted"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-app-ink">每周起始日</span>
          <select
            value={settings.firstDayOfWeek}
            onChange={(event) => onChange({ firstDayOfWeek: event.target.value as UserSettings["firstDayOfWeek"] })}
            className="mt-2 h-11 w-full rounded-lg border border-app-line bg-white px-3 text-sm outline-none transition focus:border-app-teal focus:ring-2 focus:ring-teal-100"
          >
            <option value="monday">周一</option>
            <option value="sunday">周日</option>
          </select>
        </label>
        </div>
      </Card>
      <LimitRecommendationModal
        open={recommendationOpen}
        onClose={() => setRecommendationOpen(false)}
        onApply={(limit) => onChange({ targetEnabled: true, dailyTarget: limit })}
      />
    </>
  );
}
