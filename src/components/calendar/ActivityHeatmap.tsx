import { useEffect, useMemo, useRef } from "react";
import { addDays, formatDateZh, startOfDay, toDateKey } from "../../lib/date";
import { buildActivitySummary } from "../../lib/activity-summary";
import { getLimitColor, LIMIT_COLORS } from "../../lib/limit-color";
import { countByDate } from "../../lib/stats";
import type { SmokeRecord, UserSettings } from "../../models/smoke";
import { MetricCard } from "../ui/MetricCard";

type ActivityHeatmapProps = {
  records: SmokeRecord[];
  settings: UserSettings;
};

type HeatmapDay = {
  date: Date;
  dateKey: string;
  count: number;
};

export function ActivityHeatmap({ records, settings }: ActivityHeatmapProps) {
  const now = useMemo(() => new Date(), []);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const summary = useMemo(() => buildActivitySummary(records, now), [records, now]);
  const counts = useMemo(() => countByDate(records), [records]);
  const weeks = useMemo(() => buildWeeks(counts, now), [counts, now]);
  const maxCount = Math.max(1, summary.peakDaily);
  const referenceLimit =
    settings.targetEnabled && settings.dailyTarget !== undefined ? settings.dailyTarget : maxCount;

  useEffect(() => {
    const container = scrollRef.current;
    if (container) container.scrollLeft = container.scrollWidth;
  }, [weeks]);

  return (
    <section className="motion-card space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard label="累计抽烟数" value={summary.total} helper="全部历史记录总数" />
        <MetricCard label="峰值抽烟数" value={summary.peakDaily} helper="单日最高记录数量" tone="warn" />
        <MetricCard label="当前连续抽烟天数" value={summary.currentStreak} helper="连续到今天的天数" />
        <MetricCard label="最长连续抽烟天数" value={summary.longestStreak} helper="历史最长连续天数" />
      </div>

      <div className="rounded-lg border border-app-line bg-white p-4 shadow-hairline">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-app-ink">近 365 天烟量热力图</h2>
          <p className="mt-1 text-sm text-app-muted">颜色由绿色逐渐变为黄色，达到限额后显示红色。</p>
        </div>
        <div className="flex">
          <div className="mr-2 grid shrink-0 grid-rows-7 gap-[3px] pt-6 text-[10px] text-app-muted">
            <span />
            <span>一</span>
            <span />
            <span>三</span>
            <span />
            <span>五</span>
            <span />
          </div>
          <div ref={scrollRef} className="min-w-0 flex-1 overflow-x-auto pb-2">
            <div className="min-w-max">
              <div className="mb-1 flex gap-[3px]">
                {weeks.map((week, index) => (
                  <div key={`month-${week[0].dateKey}`} className="w-3 text-[10px] text-app-muted">
                    {getMonthLabel(week, index, weeks)}
                  </div>
                ))}
              </div>
              <div className="flex gap-[3px]">
                {weeks.map((week) => (
                  <div key={week[0].dateKey} className="grid grid-rows-7 gap-[3px]">
                    {week.map((day) => (
                      <div
                        key={day.dateKey}
                        title={`${formatDateZh(day.date)} · ${day.count} 次`}
                        className="h-3 w-3 rounded-[3px] border border-black/5"
                        style={{ backgroundColor: heatColor(day.count, referenceLimit) }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-app-muted">
          <span>低</span>
          {LIMIT_COLORS.map((color) => (
            <span
              key={color}
              className="h-3 w-3 rounded-[3px] border border-black/5"
              style={{ backgroundColor: color }}
            />
          ))}
          <span>限额</span>
        </div>
      </div>
    </section>
  );
}

function buildWeeks(counts: Record<string, number>, now: Date) {
  const end = startOfDay(now);
  const start = addDays(end, -364);
  const gridStart = addDays(start, -start.getDay());
  const gridEnd = addDays(end, 6 - end.getDay());
  const days: HeatmapDay[] = [];

  for (let cursor = gridStart; cursor <= gridEnd; cursor = addDays(cursor, 1)) {
    const dateKey = toDateKey(cursor);
    days.push({ date: cursor, dateKey, count: counts[dateKey] || 0 });
  }

  const weeks: HeatmapDay[][] = [];
  for (let index = 0; index < days.length; index += 7) {
    weeks.push(days.slice(index, index + 7));
  }
  return weeks;
}

function getMonthLabel(week: HeatmapDay[], index: number, weeks: HeatmapDay[][]) {
  const monthDay = week.find((day) => day.date.getDate() <= 7);
  if (!monthDay) return "";
  if (index > 0 && weeks[index - 1][6].date.getMonth() === monthDay.date.getMonth()) return "";
  return `${monthDay.date.getMonth() + 1}月`;
}

function heatColor(count: number, limit: number) {
  if (count <= 0) return "rgb(var(--app-heat-0))";
  return getLimitColor(count, limit) || "rgb(var(--app-heat-0))";
}
