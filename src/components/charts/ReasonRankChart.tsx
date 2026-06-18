import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ReasonPoint } from "../../lib/stats";
import type { StatsMetric } from "../../models/smoke";
import { EmptyState } from "../ui/EmptyState";
import { ChartFrame } from "./ChartFrame";

type ReasonRankChartProps = {
  data: ReasonPoint[];
  metric: StatsMetric;
};

export function ReasonRankChart({ data, metric }: ReasonRankChartProps) {
  return (
    <ChartFrame
      title={metric === "tar" ? "原因标称焦油量排行" : "原因排行"}
      description={
        metric === "tar"
          ? "按触发原因聚合标称焦油量，未填写原因单独显示。"
          : "保留未填写分类，前 5 个原因之外合并为其他。"
      }
    >
      {!data.length ? (
        <EmptyState>还没有可统计的原因。</EmptyState>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
              <CartesianGrid stroke="#e5ebe8" strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={metric === "tar"} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#667085" }} />
              <YAxis
                type="category"
                dataKey="label"
                width={72}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "#667085" }}
              />
              <Tooltip
                formatter={(value, _name, item) => [
                  metric === "tar"
                    ? `${Number(value).toFixed(1)} mg · ${item.payload.percent}%`
                    : `${value} 次 · ${item.payload.percent}%`,
                  metric === "tar" ? "标称焦油量" : "次数",
                ]}
              />
              <Bar dataKey="count" fill="#14b8a6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartFrame>
  );
}
