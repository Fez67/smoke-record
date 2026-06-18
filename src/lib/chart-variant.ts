import type { StatsMetric, StatsPeriod } from "../models/smoke";

export type TrendChartVariant = "scatter" | "area" | "line" | "bar";

export function getTrendChartVariant(metric: StatsMetric, period: StatsPeriod): TrendChartVariant {
  if (metric === "tar") {
    if (period === "day") return "scatter";
    if (period === "week") return "area";
    if (period === "month") return "line";
    return "bar";
  }
  return period === "month" ? "line" : "bar";
}
