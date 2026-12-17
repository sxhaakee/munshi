"use client";

import { useState } from "react";
import { useT, type StringKey } from "@/lib/i18n";
import type { TraceStep } from "@/lib/types";

interface StepChecklistProps {
  steps: TraceStep[];
  streaming?: boolean;
}

function labelKey(step: TraceStep): StringKey {
  if (step.node === "write_sql" && !step.detail.sql) return "steps.readQuestion";
  return `steps.${step.node}` as StringKey;
}

/**
 * Live list of the agent's steps while it works; afterwards it folds into one line
 * ("Munshi's steps · 6 · 1.7 s") that opens on tap, so the answer stays the focus.
 */
export function StepChecklist({ steps, streaming = false }: StepChecklistProps) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  if (steps.length === 0 && !streaming) return null;

  const totalMs = Math.round(steps.reduce((sum, s) => sum + s.ms, 0));
  const expanded = streaming || open;

  return (
    <div className="text-sm">
      {!streaming && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex items-center gap-2 rounded-[2px] px-1 py-0.5 text-xs text-ink-soft hover:text-ink"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={`transition-transform ${open ? "rotate-90" : ""}`} aria-hidden="true">
            <path d="M9 18l6-6-6-6" />
          </svg>
          {t("steps.title")} · {steps.length} · {(totalMs / 1000).toFixed(1)} s
        </button>
      )}

      {expanded && (
        <ul className={`space-y-1.5 ${streaming ? "" : "mt-2 border-l-2 border-zari/40 pl-3"}`}>
          {steps.map((step, idx) => {
            const isError = typeof step.detail.error === "string" && step.detail.error.length > 0;
            return (
              <li key={`${step.node}-${idx}`} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2.5 text-ink">
                  <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${isError ? "bg-sindoor/15 text-sindoor" : "bg-mor/15 text-mor"}`}>
                    {isError ? (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M12 8v5M12 16h.01" /></svg>
                    ) : (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>
                    )}
                  </span>
                  <span>{t(labelKey(step))}</span>
                </span>
                <span className="font-mono text-xs text-ink-soft">{Math.round(step.ms)} ms</span>
              </li>
            );
          })}
          {streaming && (
            <li className="flex items-center gap-2.5 text-ink-soft">
              <span className="ml-0.5 h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-mor" />
              <span>{t("steps.working")}</span>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
