import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { StatsMetric, StatsPeriod } from "../../models/smoke";
import type { TrendPoint } from "../../lib/stats";
import { getTrendChartVariant } from "../../lib/chart-variant";
import { EmptyState } from "../ui/EmptyState";
import { ChartFrame } from "./ChartFrame";

type TrendChartProps = {
  data: TrendPoint[];
  period: StatsPeriod;
  metric: StatsMetric;
  target?: number;
};

export function TrendChart({ data, period, metric, target }: TrendChartProps) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const chartVariant = getTrendChartVariant(metric, period);
  const scatterData = data.map((item, index) => ({ ...item, index }));
  const periodTitle =
    period === "day" ? "一天节奏" : period === "week" ? "本周趋势" : period === "month" ? "本月趋势" : "本年趋势";
  const tarTitle =
    period === "day"
      ? "今日标称焦油节奏"
      : period === "week"
        ? "本周标称焦油趋势"
        : period === "month"
          ? "本月标称焦油趋势"
          : "本年标称焦油趋势";
  const title = metric === "tar" ? tarTitle : periodTitle;
  const description =
    metric === "tar"
      ? period === "day"
        ? "按小时汇总已填写的包装标称焦油量，单位 mg。"
        : "观察当前周期标称焦油量变化，未填写焦油的记录不计入合计。"
      : period === "day"
      ? "按小时查看今天的记录分布。"
      : "观察当前周期数量变化，限额线仅在开启限额后显示。";
  const tooltipFormatter = (value: unknown): [string, string] => [
    metric === "tar" ? `${Number(value).toFixed(1)} mg` : `${String(value)} 次`,
    metric === "tar" ? "标称焦油量" : "数量",
  ];

  if (!total) {
    return (
      <ChartFrame title={title} description={description}>
        <EmptyState>当前范围暂无记录，图表会在记录后自动出现。</EmptyState>
      </ChartFrame>
    );
  }

  return (
    <ChartFrame title={title} description={description}>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          {chartVariant === "scatter" ? (
            <ScatterChart margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="#e5ebe8" strokeDasharray="3 3" vertical={false} />
              <XAxis
                type="number"
                dataKey="index"
                domain={[0, Math.max(scatterData.length - 1, 0)]}
                ticks={scatterData.map((item) => item.index).filter((index) => index % 4 === 0)}
                tickFormatter={(index) => data[index]?.label || ""}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "#667085" }}
              />
              <YAxis
                type="number"
                dataKey="count"
                allowDecimals
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "#667085" }}
              />
              <Tooltip
                formatter={tooltipFormatter}
                labelFormatter={(_label, payload) => `${payload?.[0]?.payload?.label ?? ""}:00`}
              />
              <Scatter data={scatterData} dataKey="count" fill="#0f766e" line={{ stroke: "#5eead4", strokeWidth: 1 }} />
            </ScatterChart>
          ) : chartVariant === "area" ? (
            <AreaChart data={data} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="#e5ebe8" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#667085" }} />
              <YAxis allowDecimals tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#667085" }} />
              <Tooltip formatter={tooltipFormatter} />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#0f766e"
                strokeWidth={3}
                fill="#14b8a6"
                fillOpacity={0.18}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          ) : chartVariant === "line" ? (
            <LineChart data={data} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="#e5ebe8" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#667085" }} />
              <YAxis allowDecimals={metric === "tar"} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#667085" }} />
              <Tooltip formatter={tooltipFormatter} />
              {target !== undefined ? <ReferenceLine y={target} stroke="#d97706" strokeDasharray="4 4" /> : null}
              <Line
                type="monotone"
                dataKey="count"
                stroke="#0f766e"
                strokeWidth={3}
                dot={{ r: 3, strokeWidth: 2, fill: "#ffffff" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          ) : (
            <BarChart data={data} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="#e5ebe8" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#667085" }} />
              <YAxis allowDecimals={metric === "tar"} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#667085" }} />
              <Tooltip formatter={tooltipFormatter} />
              {target !== undefined ? <ReferenceLine y={target} stroke="#d97706" strokeDasharray="4 4" /> : null}
              <Bar dataKey="count" fill="#0f766e" radius={[6, 6, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}
