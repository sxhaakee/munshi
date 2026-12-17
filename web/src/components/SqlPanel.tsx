"use client";

import { useState } from "react";
import { useT } from "@/lib/i18n";

interface SqlPanelProps {
  sql: string;
}

export function SqlPanel({ sql }: SqlPanelProps) {
  const { t } = useT();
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
    <div className="rounded-[2px] border border-zari/45 bg-ivory">
      <div className="flex items-center justify-between px-4 py-2.5">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 text-xs font-medium text-neel hover:text-ink"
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
          <span>{t("answer.howCalculated")}</span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-soft">SQL</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="rounded-[2px] border border-zari/45 bg-khadi/60 px-2.5 py-1 text-xs font-medium text-ink-soft transition-colors hover:border-sindoor hover:text-ink"
        >
          {copied ? t("answer.copied") : t("answer.copy")}
        </button>
      </div>

      {open && (
        <div className="border-t border-zari/35 bg-khadi px-4 py-3">
          <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-ink">
            <code>{sql}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
