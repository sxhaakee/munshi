import type { TraceStep } from "@/lib/types";

const STEP_LABELS: Record<string, string> = {
  retrieve_schema: "Finding the right tables",
  write_sql: "Writing SQL",
  guard_sql: "Safety check",
  run_sql: "Running query",
  fix_sql: "Fixing a mistake",
  make_chart: "Drawing chart",
  answer: "Writing answer",
  verify: "Checking every number",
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
    <div className="rounded-[2px] border border-zari/45 bg-khadi/65 px-4 py-3">
      <div className="flex items-center justify-between text-xs font-medium text-ink-soft">
        <span>{streaming ? "Working through your question..." : "Agent steps"}</span>
        {steps.length > 0 && (
          <span className="font-mono">
            {Math.round(steps.reduce((sum, step) => sum + step.ms, 0))} ms total
          </span>
        )}
      </div>

      <ul className="mt-2.5 space-y-2">
        {steps.map((step, idx) => {
          const label =
            step.node === "write_sql" && !step.detail.sql
              ? "Reading your question"
              : (STEP_LABELS[step.node] ?? step.node);
          const isError = typeof step.detail.error === "string" && step.detail.error.length > 0;
          return (
            <li
              key={`${step.node}-${idx}`}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="flex items-center gap-2.5 text-ink">
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                    isError
                      ? "bg-sindoor/15 text-sindoor"
                      : "bg-mor/15 text-mor"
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
              <span className="font-mono text-xs text-ink-soft">
                {Math.round(step.ms)} ms
              </span>
            </li>
          );
        })}

        {streaming && (
          <li className="flex items-center gap-2.5 text-sm text-ink-soft">
            <span className="ml-0.5 h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-mor" />
            <span>Running next step...</span>
          </li>
        )}
      </ul>
    </div>
  );
}
