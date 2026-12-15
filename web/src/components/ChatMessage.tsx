import type { ChartSpec, QueryResult, TraceStep } from "@/lib/types";
import { ResultChart } from "./ResultChart";
import { ResultsTable } from "./ResultsTable";
import { SqlPanel } from "./SqlPanel";
import { StepChecklist } from "./StepChecklist";
import { AnswerMarkdown } from "./AnswerMarkdown";

/** What Munshi's own (non-AI) checker concluded about the written answer. */
function GroundingBadge({ steps }: { steps: TraceStep[] }) {
  const v = steps.find((s) => s.node === "verify")?.detail as
    | { status?: string; checked?: number; removed?: string[] }
    | undefined;
  if (!v?.status) return null;
  const n = v.checked ?? 0;
  const text =
    v.status === "verified"
      ? n > 0
        ? `Every figure checked against your data (${n})`
        : "Answer checked against your data"
      : v.status === "repaired"
        ? `Checked against your data · ${v.removed?.length ?? 1} unsupported figure removed`
        : v.status === "fallback"
          ? "Showing your exact rows: the written answer couldn't be fully verified"
          : v.status === "no_rows"
            ? "No rows matched, so no numbers were reported"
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
}

export function ChatMessage({ turn }: ChatMessageProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-[2px] rounded-br-xs bg-sindoor px-4 py-3 text-[1rem] leading-7 text-khadi shadow-2xs sm:max-w-2xl">
          {turn.question}
        </div>
      </div>

      <div className="space-y-4 rounded-[2px] border border-zari/50 bg-ivory p-4 shadow-2xs sm:p-6">
        {(turn.streaming || turn.steps.length > 0) && (
          <StepChecklist steps={turn.steps} streaming={turn.streaming} />
        )}

        {turn.error && (
          <div className="rounded-[2px] border border-sindoor/35 bg-sindoor/10 px-4 py-3 text-sm text-sindoor">
            {turn.error}
          </div>
        )}

        {turn.answer && (
          <>
            <AnswerMarkdown text={turn.answer} />
            {!turn.streaming && <GroundingBadge steps={turn.steps} />}
          </>
        )}

        {turn.chart && turn.result && (
          <ResultChart chart={turn.chart} result={turn.result} />
        )}

        {turn.sql && <SqlPanel sql={turn.sql} />}

        {turn.result && <ResultsTable result={turn.result} />}
      </div>
    </div>
  );
}
