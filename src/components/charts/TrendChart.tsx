import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { StatsPeriod } from "../../models/smoke";
import type { TrendPoint } from "../../lib/stats";
import { EmptyState } from "../ui/EmptyState";
import { ChartFrame } from "./ChartFrame";

type TrendChartProps = {
  data: TrendPoint[];
  period: StatsPeriod;
  target?: number;
};

export function TrendChart({ data, period, target }: TrendChartProps) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const isLine = period === "month";
  const title = period === "day" ? "一天节奏" : period === "week" ? "本周趋势" : period === "month" ? "本月趋势" : "本年趋势";
  const description =
    period === "day"
      ? "按小时查看今天的记录分布。"
      : "观察当前周期数量变化，限额线仅在开启限额后显示。";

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
          {isLine ? (
            <LineChart data={data} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="#e5ebe8" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#667085" }} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#667085" }} />
              <Tooltip />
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
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#667085" }} />
              <Tooltip />
              {target !== undefined ? <ReferenceLine y={target} stroke="#d97706" strokeDasharray="4 4" /> : null}
              <Bar dataKey="count" fill="#0f766e" radius={[6, 6, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}
