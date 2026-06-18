import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "../ui/EmptyState";
import { ChartFrame } from "./ChartFrame";
import type { StatsMetric } from "../../models/smoke";

type HourPoint = {
  label: string;
  hour: number;
  count: number;
};

type HourDistributionChartProps = {
  data: HourPoint[];
  metric: StatsMetric;
};

export function HourDistributionChart({ data, metric }: HourDistributionChartProps) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  return (
    <ChartFrame
      title={metric === "tar" ? "高标称焦油时段" : "高频时段"}
      description={
        metric === "tar"
          ? "按 24 小时聚合标称焦油量，帮助识别暴露较高的时段。"
          : "按 24 小时聚合，帮助识别固定触发时段。"
      }
    >
      {!total ? (
        <EmptyState>暂无时段分布。</EmptyState>
      ) : (
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            {metric === "tar" ? (
              <LineChart data={data} margin={{ top: 4, right: 10, left: -22, bottom: 0 }}>
                <CartesianGrid stroke="#e5ebe8" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="hour"
                  tickFormatter={(hour) => (hour % 4 === 0 ? `${hour}` : "")}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "#667085" }}
                />
                <YAxis allowDecimals tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#667085" }} />
                <Tooltip
                  labelFormatter={(hour) => `${hour}:00`}
                  formatter={(value) => [`${Number(value).toFixed(1)} mg`, "标称焦油量"]}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#0f766e"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#14b8a6", strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            ) : (
              <BarChart data={data} margin={{ top: 4, right: 10, left: -22, bottom: 0 }}>
                <CartesianGrid stroke="#e5ebe8" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="hour"
                  tickFormatter={(hour) => (hour % 4 === 0 ? `${hour}` : "")}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "#667085" }}
                />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#667085" }} />
                <Tooltip labelFormatter={(hour) => `${hour}:00`} formatter={(value) => [`${value} 次`, "数量"]} />
                <Bar dataKey="count" fill="#0f766e" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </ChartFrame>
  );
}
