import { useMemo, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { StatsMetric, StatsPeriod } from "../../models/smoke";
import { useSmokeStore } from "../../state/smoke-store-context";
import {
  buildHourDistribution,
  buildCigaretteRank,
  buildInsights,
  buildReasonRank,
  buildTrendData,
  getComparablePeriodRanges,
  recordsInRange,
  summarizeRange,
  summarizeTarRange,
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

const metricOptions: Array<{ label: string; value: StatsMetric }> = [
  { label: "吸烟数量", value: "count" },
  { label: "标称焦油量", value: "tar" },
];

export function StatsPage() {
  const store = useSmokeStore();
  const [period, setPeriod] = useState<StatsPeriod>("week");
  const [metric, setMetric] = useState<StatsMetric>("count");
  const metricContentRef = useRef<HTMLDivElement | null>(null);
  const settings = store.data.settings;
  const comparableRanges = useMemo(
    () => getComparablePeriodRanges(period, settings),
    [period, settings],
  );
  const range = comparableRanges.current;
  const previousRange = comparableRanges.previous;
  const rangeRecords = useMemo(() => recordsInRange(store.records, range), [store.records, range]);
  const previousRecords = useMemo(() => recordsInRange(store.records, previousRange), [store.records, previousRange]);
  const trendData = useMemo(
    () => buildTrendData(store.records, period, settings, new Date(), metric),
    [store.records, period, settings, metric],
  );
  const reasonData = useMemo(() => buildReasonRank(rangeRecords, metric), [rangeRecords, metric]);
  const cigaretteData = useMemo(() => buildCigaretteRank(rangeRecords, metric), [rangeRecords, metric]);
  const hourData = useMemo(() => buildHourDistribution(rangeRecords, metric), [rangeRecords, metric]);
  const summary = useMemo(() => summarizeRange(store.records, range, settings), [store.records, range, settings]);
  const tarSummary = useMemo(() => summarizeTarRange(store.records, range), [store.records, range]);
  const previousTarSummary = useMemo(
    () => summarizeTarRange(store.records, previousRange),
    [store.records, previousRange],
  );
  const insights = useMemo(
    () => buildInsights(store.records, period, settings, new Date(), metric),
    [store.records, period, settings, metric],
  );
  const delta = rangeRecords.length - previousRecords.length;
  const tarDelta = tarSummary.total - previousTarSummary.total;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!metricContentRef.current) return;
        gsap.fromTo(
          metricContentRef.current,
          { autoAlpha: 0, y: 6 },
          { autoAlpha: 1, y: 0, duration: 0.24, ease: "power2.out", clearProps: "transform,opacity,visibility" },
        );
      });
      return () => mm.revert();
    },
    { dependencies: [metric], scope: metricContentRef, revertOnUpdate: true },
  );

  return (
    <div className="space-y-5">
      <header className="motion-card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-app-muted">趋势与洞察</p>
          <h1 className="mt-1 text-3xl font-semibold text-app-ink">统计</h1>
        </div>
        <SegmentedControl options={periodOptions} value={period} onChange={setPeriod} label="统计范围" />
      </header>

      <div className="motion-card flex flex-col gap-3 rounded-lg border border-app-line bg-app-soft/50 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-app-ink">统计维度</p>
          <p className="mt-0.5 text-xs leading-5 text-app-muted">
            {metric === "tar" ? "包装标称值用于观察趋势，不代表人体实际吸收量。" : "按每次抽烟记录统计数量变化。"}
          </p>
        </div>
        <SegmentedControl options={metricOptions} value={metric} onChange={setMetric} label="统计维度" />
      </div>

      <div ref={metricContentRef} className="space-y-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {metric === "count" ? (
            <>
              <MetricCard label="当前总数" value={summary.total} helper="当前范围内记录总数" />
              <MetricCard
                label="较上周期"
                value={delta === 0 ? "持平" : `${delta > 0 ? "+" : ""}${delta}`}
                helper="当前周期减上一周期"
                tone={delta > 0 ? "warn" : "good"}
              />
              <MetricCard label="日均" value={summary.average.toFixed(1)} helper={`按完整 ${summary.days} 天周期计算`} />
              <MetricCard
                label="限额内天数"
                value={summary.achievedDays ?? "未开启"}
                helper={settings.targetEnabled ? `超出 ${summary.exceededDays ?? 0} 天` : "可在我的页开启限额"}
              />
            </>
          ) : (
            <>
              <MetricCard
                label="当前总标称量"
                value={`${tarSummary.total.toFixed(1)} mg`}
                helper="当前范围内已填写记录合计"
              />
              <MetricCard
                label="较上周期"
                value={tarDelta === 0 ? "持平" : `${tarDelta > 0 ? "+" : ""}${tarDelta.toFixed(1)} mg`}
                helper={formatTarDeltaHelper(tarSummary.total, previousTarSummary.total)}
                tone={tarDelta > 0 ? "warn" : "good"}
              />
              <MetricCard
                label="日均标称量"
                value={`${tarSummary.average.toFixed(1)} mg`}
                helper={`按完整 ${tarSummary.days} 天周期计算`}
              />
              <MetricCard
                label="记录完整度"
                value={`${tarSummary.filledRecords} / ${tarSummary.totalRecords}`}
                helper={
                  tarSummary.totalRecords
                    ? `${Math.round(tarSummary.completeness * 100)}% 的记录填写了焦油`
                    : "当前范围还没有记录"
                }
              />
            </>
          )}
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
          <TrendChart
            data={trendData}
            period={period}
            metric={metric}
            target={metric === "count" && settings.targetEnabled ? settings.dailyTarget : undefined}
          />
          <ReasonRankChart data={reasonData} metric={metric} />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)]">
          <HourDistributionChart data={hourData} metric={metric} />
          <DonutChart
            title={metric === "tar" ? "香烟类别标称焦油分布" : "香烟类别分布"}
            description={
              metric === "tar"
                ? "按香烟类别聚合已填写的标称焦油量，最多展示 5 类。"
                : "按你输入的香烟类别聚合，最多展示 5 类，其余合并。"
            }
            data={cigaretteData}
            emptyText={
              metric === "tar"
                ? "当前范围还没有同时填写香烟类别和焦油含量的记录。"
                : "还没有填写香烟类别。下次记录时可输入“七星10”或“白利群”。"
            }
            metric={metric}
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

        {metric === "tar" ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
            标称焦油量来自你填写的包装数值，仅用于观察个人减量趋势，不代表安全限额或人体实际吸收量。
          </div>
        ) : null}
      </div>
    </div>
  );
}

function formatTarDeltaHelper(current: number, previous: number) {
  if (previous === 0) return current === 0 ? "与上周期持平" : "上周期无已填写焦油记录";
  const percent = ((current - previous) / previous) * 100;
  return `较上周期${percent > 0 ? "增加" : "减少"} ${Math.abs(percent).toFixed(1)}%`;
}
