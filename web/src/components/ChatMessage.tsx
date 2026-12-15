import type { ChartSpec, QueryResult, TraceStep } from "@/lib/types";
import { ResultChart } from "./ResultChart";
import { ResultsTable } from "./ResultsTable";
import { SqlPanel } from "./SqlPanel";
import { StepChecklist } from "./StepChecklist";

/** Renders the model's light markdown (**bold**) as React nodes; never injects HTML. */
function renderAnswer(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={i} className="font-semibold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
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
        <div className="max-w-2xl rounded-[2px] rounded-br-xs bg-sindoor px-4 py-2.5 text-sm leading-6 text-khadi shadow-2xs">
          {turn.question}
        </div>
      </div>

      <div className="space-y-3 rounded-[2px] border border-zari/50 bg-ivory p-4 shadow-2xs sm:p-5">
        {(turn.streaming || turn.steps.length > 0) && (
          <StepChecklist steps={turn.steps} streaming={turn.streaming} />
        )}

        {turn.error && (
          <div className="rounded-[2px] border border-sindoor/35 bg-sindoor/10 px-4 py-3 text-sm text-sindoor">
            {turn.error}
          </div>
        )}

        {turn.answer && (
          <div className="whitespace-pre-wrap text-sm leading-6 text-ink">
            {renderAnswer(turn.answer)}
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
