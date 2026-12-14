"use client";

import { useState } from "react";
import type { JsonPrimitive, QueryResult } from "@/lib/types";

interface ResultsTableProps {
  result: QueryResult;
}

const MAX_VISIBLE_ROWS = 50;

function formatCell(value: JsonPrimitive): string {
  if (value === null || value === undefined) {
    return "—";
  }
  if (typeof value === "number") {
    return Number.isInteger(value) ? value.toLocaleString("en-IN") : value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  }
  return String(value);
}

export function ResultsTable({ result }: ResultsTableProps) {
  const [open, setOpen] = useState(false);

  if (result.columns.length === 0) {
    return null;
  }

  const visibleRows = result.rows.slice(0, MAX_VISIBLE_ROWS);
  const clipped = result.rows.length > MAX_VISIBLE_ROWS || result.truncated;

  return (
    <div className="rounded-xl border border-stone-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-medium text-stone-700 hover:text-stone-900"
      >
        <span className="inline-flex items-center gap-2">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={`transition-transform ${open ? "rotate-90" : ""}`}
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
          <span>Results ({result.rows.length} {result.rows.length === 1 ? "row" : "rows"})</span>
        </span>
        <span className="text-stone-400">{open ? "Hide" : "Show"}</span>
      </button>

      {open && (
        <div className="border-t border-stone-200">
          {visibleRows.length === 0 ? (
            <p className="px-4 py-3 text-xs text-stone-500">Query returned 0 rows.</p>
          ) : (
            <div className="max-h-80 overflow-auto">
              <table className="min-w-full divide-y divide-stone-200 text-left text-xs">
                <thead className="sticky top-0 bg-stone-50 text-stone-600">
                  <tr>
                    {result.columns.map((column) => (
                      <th key={column} className="whitespace-nowrap px-4 py-2.5 font-medium">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 bg-white text-stone-800">
                  {visibleRows.map((row, rowIdx) => (
                    <tr key={rowIdx} className="hover:bg-stone-50/70">
                      {result.columns.map((col, colIdx) => (
                        <td key={col} className="whitespace-nowrap px-4 py-2 font-mono">
                          {formatCell(row[colIdx] ?? null)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {clipped && (
            <div className="border-t border-stone-100 bg-stone-50 px-4 py-2 text-xs text-stone-500">
              Showing up to {MAX_VISIBLE_ROWS} rows.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
