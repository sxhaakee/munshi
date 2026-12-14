"use client";

import { useState } from "react";

interface SqlPanelProps {
  sql: string;
}

export function SqlPanel({ sql }: SqlPanelProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in non-secure context.
    }
  }

  return (
    <div className="rounded-xl border border-stone-200 bg-white">
      <div className="flex items-center justify-between px-4 py-2.5">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 hover:text-stone-900"
        >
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
          <span>SQL</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-50 hover:text-stone-900"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      {open && (
        <div className="border-t border-stone-200 bg-stone-50 px-4 py-3">
          <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-stone-800">
            <code>{sql}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
