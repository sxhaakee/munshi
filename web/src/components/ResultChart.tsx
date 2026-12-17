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


const MONEY = /amount|amt|rakam|revenue|sales|total|price|value|bill|paid|net|gross|income|spend|cost/i;
const label = (c: string) => c.replace(/_/g, " ");
const indian = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
/** Short Indian axis labels: 1.2L, 3.4Cr, 45K (₹ prefix for money columns). */
function shortIndian(n: number, money: boolean) {
  const a = Math.abs(n);
  const s = a >= 1e7 ? `${+(n / 1e7).toFixed(1)}Cr` : a >= 1e5 ? `${+(n / 1e5).toFixed(1)}L` : a >= 1e3 ? `${+(n / 1e3).toFixed(1)}K` : indian(n);
  return money ? `₹${s}` : s;
}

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
    <div className="rounded-[2px] border border-zari/45 bg-ivory p-4">
      <div className="mb-3 flex items-center justify-between text-xs font-medium text-ink-soft">
        <span>
          {label(chart.y)} · {label(chart.x)}
        </span>
        <span className="font-mono uppercase tracking-wider text-mor">{chart.type}</span>
      </div>

      <div className="h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height={256} minWidth={0}>
          {chart.type === "line" ? (
            <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5DAC6" />
              <XAxis
                dataKey={chart.x}
                tick={{ fontSize: 12, fill: "#5B5048" }}
                axisLine={{ stroke: "#C9A227" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#5B5048" }}
                axisLine={false}
                tickLine={false}
                width={60}
                tickFormatter={(v: number) => shortIndian(v, MONEY.test(chart.y))}
              />
              <Tooltip
                formatter={(v) => [MONEY.test(chart.y) ? `₹${indian(Number(v))}` : indian(Number(v)), label(chart.y)]}
                contentStyle={{
                  backgroundColor: "#FFFDF9",
                  borderColor: "#C9A227",
                  borderRadius: "0.75rem",
                  fontSize: "12px",
                  color: "#1F1A17",
                }}
              />
              <Line
                type="monotone"
                dataKey={chart.y}
                stroke="#0F6E6E"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#0F6E6E" }}
                activeDot={{ r: 5, fill: "#0B5555" }}
              />
            </LineChart>
          ) : (
            <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5DAC6" vertical={false} />
              <XAxis
                dataKey={chart.x}
                tick={{ fontSize: 12, fill: "#5B5048" }}
                axisLine={{ stroke: "#C9A227" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#5B5048" }}
                axisLine={false}
                tickLine={false}
                width={60}
                tickFormatter={(v: number) => shortIndian(v, MONEY.test(chart.y))}
              />
              <Tooltip
                formatter={(v) => [MONEY.test(chart.y) ? `₹${indian(Number(v))}` : indian(Number(v)), label(chart.y)]}
                contentStyle={{
                  backgroundColor: "#FFFDF9",
                  borderColor: "#C9A227",
                  borderRadius: "0.75rem",
                  fontSize: "12px",
                  color: "#1F1A17",
                }}
              />
              <Bar dataKey={chart.y} fill="#0F6E6E" radius={[6, 6, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
