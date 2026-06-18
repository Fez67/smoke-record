import { useMemo, useState } from "react";
import type { StatsPeriod } from "../../models/smoke";
import { useSmokeStore } from "../../state/smoke-store";
import {
  buildHourDistribution,
  buildCigaretteRank,
  buildInsights,
  buildReasonRank,
  buildTrendData,
  getPeriodRange,
  getPreviousRange,
  recordsInRange,
  summarizeRange,
} from "../../lib/stats";
import { SegmentedControl } from "../../components/ui/SegmentedControl";
import { MetricCard } from "../../components/ui/MetricCard";
import { Card } from "../../components/ui/Card";
import { TrendChart } from "../../components/charts/TrendChart";
import { ReasonRankChart } from "../../components/charts/ReasonRankChart";
import { HourDistributionChart } from "../../components/charts/HourDistributionChart";
import { DonutChart } from "../../components/charts/DonutChart";

const periodOptions: Array<{ label: string; value: StatsPeriod }> = [
  { label: "日", value: "day" },
  { label: "周", value: "week" },
  { label: "月", value: "month" },
  { label: "年", value: "year" },
];

export function StatsPage() {
  const store = useSmokeStore();
  const [period, setPeriod] = useState<StatsPeriod>("week");
  const settings = store.data.settings;
  const range = useMemo(() => getPeriodRange(period, settings), [period, settings]);
  const previousRange = useMemo(() => getPreviousRange(period, settings), [period, settings]);
  const rangeRecords = useMemo(() => recordsInRange(store.records, range), [store.records, range]);
  const previousRecords = useMemo(() => recordsInRange(store.records, previousRange), [store.records, previousRange]);
  const trendData = useMemo(() => buildTrendData(store.records, period, settings), [store.records, period, settings]);
  const reasonData = useMemo(() => buildReasonRank(rangeRecords), [rangeRecords]);
  const cigaretteData = useMemo(() => buildCigaretteRank(rangeRecords), [rangeRecords]);
  const hourData = useMemo(() => buildHourDistribution(rangeRecords), [rangeRecords]);
  const summary = useMemo(() => summarizeRange(store.records, range, settings), [store.records, range, settings]);
  const insights = useMemo(() => buildInsights(store.records, period, settings), [store.records, period, settings]);
  const delta = rangeRecords.length - previousRecords.length;

  return (
    <div className="space-y-5">
      <header className="motion-card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-app-muted">趋势与洞察</p>
          <h1 className="mt-1 text-3xl font-semibold text-app-ink">统计</h1>
        </div>
        <SegmentedControl options={periodOptions} value={period} onChange={setPeriod} label="统计范围" />
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard label="当前总数" value={summary.total} helper="当前范围内记录总数" />
        <MetricCard label="较上周期" value={delta === 0 ? "持平" : `${delta > 0 ? "+" : ""}${delta}`} helper="当前周期减上一周期" tone={delta > 0 ? "warn" : "good"} />
        <MetricCard label="日均" value={summary.average.toFixed(1)} helper={`按完整 ${summary.days} 天周期计算`} />
        <MetricCard label="限额内天数" value={summary.achievedDays ?? "未开启"} helper={settings.targetEnabled ? `超出 ${summary.exceededDays ?? 0} 天` : "可在我的页开启限额"} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
        <TrendChart data={trendData} period={period} target={settings.targetEnabled ? settings.dailyTarget : undefined} />
        <ReasonRankChart data={reasonData} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)]">
        <HourDistributionChart data={hourData} />
        <DonutChart
          title="香烟类别分布"
          description="按你输入的香烟类别聚合，最多展示 5 类，其余合并。"
          data={cigaretteData}
          emptyText="还没有填写香烟类别。下次记录时可输入“七星10”或“白利群”。"
        />
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-app-ink">本地洞察</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {insights.map((insight) => (
            <p key={insight} className="rounded-lg bg-app-soft px-3 py-2 text-sm leading-6 text-app-ink">
              {insight}
            </p>
          ))}
        </div>
      </Card>
    </div>
  );
}
