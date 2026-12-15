"use client";

import { useState } from "react";
import type { TableExtraction } from "@/lib/api";

interface PhotoTableReviewProps {
  extraction: TableExtraction;
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onSave: (file: File) => void;
}

function toCsv(columns: string[], rows: string[][]): string {
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return [columns, ...rows].map((r) => r.map((c) => esc(c ?? "")).join(",")).join("\n");
}

function safeName(title: string): string {
  return (title || "photo_table").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 56) || "photo_table";
}

/**
 * Review screen for a table read from a photo. The AI only transcribes; Munshi's own checks
 * (qty × rate = amount, items vs printed total) are shown, and every cell stays editable.
 */
export function PhotoTableReview({ extraction, saving, error, onCancel, onSave }: PhotoTableReviewProps) {
  const [name, setName] = useState(safeName(extraction.title));
  const [columns, setColumns] = useState(extraction.columns);
  const [rows, setRows] = useState(extraction.rows);

  const setCell = (r: number, c: number, v: string) =>
    setRows((prev) => prev.map((row, i) => (i === r ? row.map((cell, j) => (j === c ? v : cell)) : row)));
  const removeRow = (r: number) => setRows((prev) => prev.filter((_, i) => i !== r));

  function save() {
    const file = new File([toCsv(columns, rows)], `${safeName(name)}.csv`, { type: "text/csv" });
    onSave(file);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="photo-review-title">
      <div className="ledger-slip flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden bg-ivory">
        <div className="border-b border-ink/20 px-5 pt-5 pb-4 sm:px-6">
          <p className="eyebrow">Photo to table</p>
          <h2 id="photo-review-title" className="font-display mt-2 text-2xl font-semibold text-neel">
            Check what Munshi read
          </h2>
          <p className="mt-1 text-sm leading-6 text-ink-soft">
            An AI copied this from your photo. Fix any cell before saving; your questions will be answered from exactly
            this table.
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {extraction.checks.length > 0 && (
            <ul className="mb-3 space-y-1">
              {extraction.checks.map((c) => (
                <li key={c} className="text-sm text-mor-deep">✓ {c}</li>
              ))}
            </ul>
          )}
          {extraction.warnings.length > 0 && (
            <ul className="mb-4 space-y-1 border-l-[3px] border-sindoor bg-sindoor/[0.06] px-3 py-2">
              {extraction.warnings.map((w) => (
                <li key={w} className="text-sm text-sindoor-deep">⚠ {w}</li>
              ))}
            </ul>
          )}

          <label className="block text-sm font-semibold text-ink" htmlFor="photo-table-name">
            Save as
          </label>
          <input
            id="photo-table-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 mb-4 w-full border-0 border-b-[1.5px] border-ink/55 bg-transparent px-0.5 py-2 text-base focus:border-sindoor focus:outline-none sm:text-sm"
          />

          <div className="overflow-x-auto border border-ink/60">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-khadi-deep/60">
                <tr>
                  {columns.map((c, j) => (
                    <th key={j} className="border-b border-ink/40 p-0">
                      <input
                        aria-label={`Column ${j + 1} name`}
                        value={c}
                        onChange={(e) => setColumns((prev) => prev.map((x, k) => (k === j ? e.target.value : x)))}
                        className="w-full min-w-24 bg-transparent px-2 py-2 font-mono text-xs font-semibold uppercase tracking-wide focus:bg-ivory focus:outline-none"
                      />
                    </th>
                  ))}
                  <th className="w-8 border-b border-ink/40" aria-label="Remove row" />
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className="border-b border-dashed border-ink/15">
                    {row.map((cell, j) => (
                      <td key={j} className="p-0">
                        <input
                          aria-label={`Row ${i + 1}, ${columns[j]}`}
                          value={cell}
                          onChange={(e) => setCell(i, j, e.target.value)}
                          className={`w-full ${j === 0 ? "min-w-44" : "min-w-20"} bg-transparent px-2 py-2 tabular-nums focus:bg-haldi/10 focus:outline-none ${cell === "" ? "bg-sindoor/[0.07]" : ""}`}
                        />
                      </td>
                    ))}
                    <td className="text-center">
                      <button type="button" onClick={() => removeRow(i)} className="px-2 text-ink-soft hover:text-sindoor" aria-label={`Remove row ${i + 1}`}>
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-ink-soft">
            {rows.length} rows · read by {extraction.model}. Empty cells are ones the photo didn&apos;t show clearly.
          </p>
          {error && <p role="alert" className="mt-3 text-sm text-sindoor">{error}</p>}
        </div>

        <div className="flex gap-3 border-t border-ink/20 px-5 py-4 sm:justify-end sm:px-6">
          <button type="button" onClick={onCancel} className="btn-ink flex-1 px-4 py-2.5 text-sm font-semibold sm:flex-none">
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving || rows.length === 0}
            className="btn-sindoor flex-1 px-5 py-2.5 text-sm font-semibold disabled:opacity-60 sm:flex-none"
          >
            {saving ? "Saving…" : "Looks right, save"}
          </button>
        </div>
      </div>
    </div>
  );
}
