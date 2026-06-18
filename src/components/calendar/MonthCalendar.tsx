import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, addMonths, monthLabel, startOfWeek, toDateKey } from "../../lib/date";
import { getLimitColor, LIMIT_COLORS } from "../../lib/limit-color";
import type { UserSettings } from "../../models/smoke";
import { Button } from "../ui/Button";

type MonthCalendarProps = {
  month: Date;
  selectedDate: Date;
  counts: Record<string, number>;
  settings: UserSettings;
  onMonthChange: (month: Date) => void;
  onSelectDate: (date: Date) => void;
};

export function MonthCalendar({
  month,
  selectedDate,
  counts,
  settings,
  onMonthChange,
  onSelectDate,
}: MonthCalendarProps) {
  const selectedRef = useRef<HTMLButtonElement | null>(null);
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const gridStart = startOfWeek(firstDay, settings.firstDayOfWeek);
  const days = Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
  const maxCount = Math.max(1, ...Object.values(counts));
  const todayKey = toDateKey(new Date());
  const selectedKey = toDateKey(selectedDate);
  const weekdays = settings.firstDayOfWeek === "monday" ? ["一", "二", "三", "四", "五", "六", "日"] : ["日", "一", "二", "三", "四", "五", "六"];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!selectedRef.current) return;
        gsap.fromTo(selectedRef.current, { scale: 0.96 }, { scale: 1, duration: 0.22, ease: "power2.out" });
      });
      return () => mm.revert();
    },
    { dependencies: [selectedKey], revertOnUpdate: true },
  );

  return (
    <section className="motion-card rounded-lg border border-app-line bg-white p-4 shadow-hairline">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Button variant="ghost" className="h-12 w-12 p-0" onClick={() => onMonthChange(addMonths(month, -1))} aria-label="上个月">
          <ChevronLeft size={22} />
        </Button>
        <h2 className="text-lg font-semibold text-app-ink">{monthLabel(month)}</h2>
        <Button variant="ghost" className="h-12 w-12 p-0" onClick={() => onMonthChange(addMonths(month, 1))} aria-label="下个月">
          <ChevronRight size={22} />
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-app-muted">
        {weekdays.map((day) => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((day) => {
          const key = toDateKey(day);
          const count = counts[key] || 0;
          const inMonth = day.getMonth() === month.getMonth();
          const selected = key === selectedKey;
          const isToday = key === todayKey;
          const referenceLimit =
            settings.targetEnabled && settings.dailyTarget !== undefined ? settings.dailyTarget : maxCount;
          const exceeded = settings.targetEnabled && settings.dailyTarget !== undefined && count > settings.dailyTarget;
          const limitColor = getLimitColor(count, referenceLimit);
          const bg = limitColor
            ? `color-mix(in srgb, ${limitColor} 42%, rgb(var(--app-calendar-empty)))`
            : "rgb(var(--app-calendar-empty) / 0.8)";
          return (
            <button
              key={key}
              ref={selected ? selectedRef : undefined}
              type="button"
              onClick={() => onSelectDate(day)}
              className={[
                "aspect-square rounded-lg border p-1.5 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-app-teal",
                exceeded
                  ? "border-red-300 text-red-900 ring-1 ring-red-100"
                  : selected
                    ? "border-app-teal ring-2 ring-teal-100"
                    : "border-app-line",
                exceeded ? "" : inMonth ? "text-app-ink" : "text-app-muted opacity-50",
              ].join(" ")}
              style={{ background: bg }}
            >
              <span className="flex h-full flex-col justify-between gap-1">
                <span className="flex w-full items-center justify-between gap-1">
                  <span className="text-xs font-semibold leading-none">{day.getDate()}</span>
                  <span className="flex items-center gap-1">
                    {isToday ? <span className="h-1.5 w-1.5 rounded-full bg-app-teal" /> : null}
                    {exceeded ? <span className="h-2 w-2 rounded-full bg-app-red" /> : null}
                  </span>
                </span>
                {count ? (
                  <span
                    className="flex min-h-5 w-full items-center justify-center rounded px-1 text-[11px] font-semibold leading-none"
                    style={{ backgroundColor: "rgb(var(--app-surface) / 0.78)" }}
                  >
                    {count} 次
                  </span>
                ) : (
                  <span className="min-h-5" aria-hidden="true" />
                )}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex items-center gap-3 text-xs text-app-muted">
        <span>低</span>
        {LIMIT_COLORS.map((color) => (
          <span key={color} className="h-3 w-6 rounded" style={{ backgroundColor: color }} />
        ))}
        <span>限额</span>
        <span className="ml-auto inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-app-red" />
          超出限额
        </span>
      </div>
    </section>
  );
}
