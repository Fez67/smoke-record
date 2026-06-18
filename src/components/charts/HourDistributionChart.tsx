import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "../ui/EmptyState";
import { ChartFrame } from "./ChartFrame";

type HourPoint = {
  label: string;
  hour: number;
  count: number;
};

type HourDistributionChartProps = {
  data: HourPoint[];
};

export function HourDistributionChart({ data }: HourDistributionChartProps) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  return (
    <ChartFrame title="高频时段" description="按 24 小时聚合，帮助识别固定触发时段。">
      {!total ? (
        <EmptyState>暂无时段分布。</EmptyState>
      ) : (
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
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
              <Tooltip labelFormatter={(hour) => `${hour}:00`} />
              <Bar dataKey="count" fill="#0f766e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartFrame>
  );
}
