import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { ReasonPoint } from "../../lib/stats";
import type { StatsMetric } from "../../models/smoke";
import { EmptyState } from "../ui/EmptyState";
import { ChartFrame } from "./ChartFrame";

const COLORS = ["#0f766e", "#14b8a6", "#2dd4bf", "#99f6e4", "#94a3b8", "#f59e0b"];

type DonutChartProps = {
  title: string;
  description: string;
  data: ReasonPoint[];
  emptyText: string;
  metric?: StatsMetric;
};

export function DonutChart({ title, description, data, emptyText, metric = "count" }: DonutChartProps) {
  return (
    <ChartFrame title={title} description={description}>
      {!data.length ? (
        <EmptyState>{emptyText}</EmptyState>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="label"
                innerRadius="58%"
                outerRadius="82%"
                paddingAngle={3}
                stroke="#ffffff"
                strokeWidth={3}
              >
                {data.map((entry, index) => (
                  <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, _name, item) => [
                  metric === "tar"
                    ? `${Number(value).toFixed(1)} mg · ${item.payload.percent}%`
                    : `${value} 次 · ${item.payload.percent}%`,
                  item.payload.label,
                ]}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: "#667085" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartFrame>
  );
}
