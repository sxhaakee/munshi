import type { TraceStep } from "@/lib/types";

const STEP_LABELS: Record<string, string> = {
  retrieve_schema: "Finding the right tables",
  write_sql: "Writing SQL",
  guard_sql: "Safety check",
  run_sql: "Running query",
  fix_sql: "Fixing a mistake",
  make_chart: "Drawing chart",
  answer: "Writing answer",
};

interface StepChecklistProps {
  steps: TraceStep[];
  streaming?: boolean;
}

export function StepChecklist({ steps, streaming = false }: StepChecklistProps) {
  if (steps.length === 0 && !streaming) {
    return null;
  }

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50/80 px-4 py-3">
      <div className="flex items-center justify-between text-xs font-medium text-stone-500">
        <span>{streaming ? "Working through your question..." : "Agent steps"}</span>
        {steps.length > 0 && (
          <span>
            {Math.round(steps.reduce((sum, step) => sum + step.ms, 0))} ms total
          </span>
        )}
      </div>

      <ul className="mt-2.5 space-y-2">
        {steps.map((step, idx) => {
          const label = STEP_LABELS[step.node] ?? step.node;
          const isError = typeof step.detail.error === "string" && step.detail.error.length > 0;
          return (
            <li
              key={`${step.node}-${idx}`}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="flex items-center gap-2.5 text-stone-800">
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                    isError
                      ? "bg-amber-100 text-amber-700"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {isError ? (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M12 8v5M12 16h.01" />
                    </svg>
                  ) : (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  )}
                </span>
                <span>{label}</span>
              </span>
              <span className="font-mono text-xs text-stone-500">
                {Math.round(step.ms)} ms
              </span>
            </li>
          );
        })}

        {streaming && (
          <li className="flex items-center gap-2.5 text-sm text-stone-500">
            <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-emerald-600 ml-0.5" />
            <span>Running next step...</span>
          </li>
        )}
      </ul>
    </div>
  );
}
