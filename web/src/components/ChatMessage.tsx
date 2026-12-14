import type { ChartSpec, QueryResult, TraceStep } from "@/lib/types";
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
}

export function ChatMessage({ turn }: ChatMessageProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <div className="max-w-2xl rounded-xl bg-emerald-600 px-4 py-2.5 text-sm leading-6 text-white">
          {turn.question}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
        {(turn.streaming || turn.steps.length > 0) && (
          <StepChecklist steps={turn.steps} streaming={turn.streaming} />
        )}

        {turn.error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {turn.error}
          </div>
        )}

        {turn.answer && (
          <div className="whitespace-pre-wrap text-sm leading-6 text-stone-800">
            {turn.answer}
          </div>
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
