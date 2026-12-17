"use client";

import { useState } from "react";
import { sendFeedback } from "@/lib/api";
import { useT } from "@/lib/i18n";
import type { ChartSpec, QueryResult, TraceStep } from "@/lib/types";
import { AnswerMarkdown } from "./AnswerMarkdown";
import { ResultChart } from "./ResultChart";
import { ResultsTable } from "./ResultsTable";
import { SqlPanel } from "./SqlPanel";
import { StepChecklist } from "./StepChecklist";

export interface ChatTurn {
  id: string;
  question: string;
  answer: string;
  sql: string | null;
  chart: ChartSpec | null;
  result: QueryResult | null;
  steps: TraceStep[];
  error: string | null;
  streaming?: boolean;
}

interface ChatMessageProps {
  turn: ChatTurn;
  threadId?: string | null;
  isLast?: boolean;
  onFollowUp?: (question: string) => void;
}

export function MunshiAvatar({ size = 32 }: { size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/icons/munshi-face-192.png"
      alt="Munshi ji"
      width={size}
      height={size}
      className="shrink-0 rounded-full shadow-[0_2px_6px_-2px_rgba(31,26,23,0.4)]"
    />
  );
}

/** What Munshi's own (non-AI) checker concluded about the written answer. */
function GroundingBadge({ steps }: { steps: TraceStep[] }) {
  const { t } = useT();
  const v = steps.find((s) => s.node === "verify")?.detail as
    | { status?: string; checked?: number; removed?: string[] }
    | undefined;
  if (!v?.status) return null;
  const n = v.checked ?? 0;
  const text =
    v.status === "verified"
      ? n > 0
        ? t("badge.verified", { n })
        : t("badge.verifiedNoCount")
      : v.status === "repaired"
        ? t("badge.repaired", { n: v.removed?.length ?? 1 })
        : v.status === "fallback"
          ? t("badge.fallback")
          : v.status === "no_rows"
            ? t("badge.noRows")
            : null;
  if (!text) return null;
  const good = v.status === "verified" || v.status === "repaired";
  return (
    <p className={`flex items-center gap-2 text-xs ${good ? "text-mor-deep" : "text-ink-soft"}`}>
      <span aria-hidden="true" className={`inline-flex h-4 w-4 items-center justify-center rounded-full ${good ? "bg-mor/15" : "bg-ink/10"}`}>
        {good ? "✓" : "i"}
      </span>
      {text}
    </p>
  );
}

function toCsv(result: QueryResult): string {
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [result.columns.map(esc).join(","), ...result.rows.map((r) => r.map(esc).join(","))].join("\n");
}

function downloadCsv(result: QueryResult, name: string) {
  const blob = new Blob(["﻿" + toCsv(result)], { type: "text/csv;charset=utf-8" }); // BOM so Excel shows ₹ and Indic text
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name.replace(/[^\p{L}\p{N}]+/gu, "_").slice(0, 40) || "munshi"}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function ActionButton({ label, onClick, active, children }: { label: string; onClick: () => void; active?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`inline-flex h-8 items-center gap-1.5 rounded-[2px] px-2 text-xs transition-colors ${active ? "bg-mor/12 text-mor-deep" : "text-ink-soft hover:bg-khadi-deep hover:text-ink"}`}
    >
      {children}
    </button>
  );
}

export function ChatMessage({ turn, threadId, isLast = false, onFollowUp }: ChatMessageProps) {
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState<1 | -1 | null>(null);
  const note = turn.steps.find((s) => s.node === "write_sql")?.detail.note as string | undefined;
  const done = !turn.streaming && Boolean(turn.answer || turn.error);
  const hasData = Boolean(turn.result && turn.result.rows.length > 0);

  async function copy() {
    try {
      await navigator.clipboard.writeText(turn.answer);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  }

  function rate(value: 1 | -1) {
    setRating(value);
    void sendFeedback({ thread_id: threadId ?? null, question: turn.question, answer: turn.answer.slice(0, 2000), rating: value }).catch(() => {});
  }

  const followUps = [t("answer.fuMonth"), t("answer.fuTop10"), t("answer.fuBottom")];

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-[14px] rounded-br-[4px] bg-sindoor px-4 py-2.5 text-[1rem] leading-7 text-khadi shadow-2xs sm:max-w-xl">
          {turn.question}
        </div>
      </div>

      <div className="flex items-start gap-3">
        <div className="pt-1">
          <MunshiAvatar size={32} />
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          {(turn.streaming || turn.steps.length > 0) && <StepChecklist steps={turn.steps} streaming={turn.streaming} />}

          {note && done && (
            <p className="border-l-2 border-haldi/70 pl-3 text-xs leading-5 text-ink-soft">
              <span className="font-semibold text-ink">{t("answer.howRead")}:</span> {note}
            </p>
          )}

          {turn.error && !turn.answer && (
            <div className="rounded-[2px] border border-sindoor/35 bg-sindoor/[0.07] px-4 py-3 text-sm text-sindoor-deep">{turn.error}</div>
          )}

          {turn.answer && (
            <div className="rounded-[4px] border border-zari/45 bg-ivory px-4 py-4 shadow-2xs sm:px-5">
              <AnswerMarkdown text={turn.answer} />
              {!turn.streaming && (
                <div className="mt-3">
                  <GroundingBadge steps={turn.steps} />
                </div>
              )}
            </div>
          )}

          {turn.chart && turn.result && <ResultChart chart={turn.chart} result={turn.result} />}

          {done && turn.answer && (
            <div className="-ml-2 flex flex-wrap items-center gap-0.5">
              <ActionButton label={copied ? t("answer.copied") : t("answer.copy")} onClick={copy}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="9" y="9" width="11" height="11" rx="2" />
                  <path d="M5 15V5a2 2 0 0 1 2-2h10" />
                </svg>
                <span className="hidden sm:inline">{copied ? t("answer.copied") : t("answer.copy")}</span>
              </ActionButton>
              {hasData && turn.result && (
                <ActionButton label={t("answer.downloadCsv")} onClick={() => downloadCsv(turn.result!, turn.question)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />
                  </svg>
                  <span className="hidden sm:inline">CSV</span>
                </ActionButton>
              )}
              <ActionButton label={t("answer.helpful")} onClick={() => rate(1)} active={rating === 1}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M7 10v11H3V10zM7 10l4-8a3 3 0 0 1 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.1 21H7" />
                </svg>
              </ActionButton>
              <ActionButton label={t("answer.notHelpful")} onClick={() => rate(-1)} active={rating === -1}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="rotate-180">
                  <path d="M7 10v11H3V10zM7 10l4-8a3 3 0 0 1 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.1 21H7" />
                </svg>
              </ActionButton>
              {rating !== null && <span className="ml-1 text-xs text-ink-soft">{t("answer.thanks")}</span>}
            </div>
          )}

          {done && (turn.sql || turn.result) && (
            <div className="space-y-2">
              {turn.sql && <SqlPanel sql={turn.sql} />}
              {turn.result && <ResultsTable result={turn.result} />}
            </div>
          )}

          {isLast && done && hasData && onFollowUp && (
            <div className="pt-1">
              <p className="mb-2 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink-soft">{t("answer.followUps")}</p>
              <div className="flex flex-wrap gap-2">
                {followUps.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onFollowUp(q)}
                    className="rounded-full border border-zari/60 bg-ivory px-3 py-1.5 text-sm text-ink transition-colors hover:border-mor/60 hover:bg-mor/10 hover:text-mor-deep"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
