"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChartSpec, JsonPrimitive, QueryResult } from "@/lib/types";

interface ResultChartProps {
  chart: ChartSpec;
  result: QueryResult;
}

type ChartRow = Record<string, JsonPrimitive>;

export function ResultChart({ chart, result }: ResultChartProps) {
  const xIndex = result.columns.indexOf(chart.x);
  const yIndex = result.columns.indexOf(chart.y);

  if (xIndex === -1 || yIndex === -1 || result.rows.length === 0) {
    return null;
  }

  const data: ChartRow[] = result.rows.slice(0, 50).map((row) => ({
    [chart.x]: row[xIndex] ?? "",
    [chart.y]: typeof row[yIndex] === "number" ? row[yIndex] : Number(row[yIndex] ?? 0),
  }));

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between text-xs font-medium text-stone-500">
        <span>
          {chart.y} by {chart.x}
        </span>
        <span className="uppercase tracking-wider">{chart.type}</span>
      </div>

      <div className="h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height={256} minWidth={0}>
          {chart.type === "line" ? (
            <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
              <XAxis
                dataKey={chart.x}
                tick={{ fontSize: 12, fill: "#57534e" }}
                axisLine={{ stroke: "#d6d3d1" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#57534e" }}
                axisLine={false}
                tickLine={false}
                width={56}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e7e5e4",
                  borderRadius: "0.75rem",
                  fontSize: "12px",
                }}
              />
              <Line
                type="monotone"
                dataKey={chart.y}
                stroke="#059669"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#059669" }}
                activeDot={{ r: 5, fill: "#047857" }}
              />
            </LineChart>
          ) : (
            <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
              <XAxis
                dataKey={chart.x}
                tick={{ fontSize: 12, fill: "#57534e" }}
                axisLine={{ stroke: "#d6d3d1" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#57534e" }}
                axisLine={false}
                tickLine={false}
                width={56}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e7e5e4",
                  borderRadius: "0.75rem",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey={chart.y} fill="#059669" radius={[6, 6, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
