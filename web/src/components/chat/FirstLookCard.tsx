"use client";

import { useT } from "@/lib/i18n";
import type { FirstLookStructured } from "@/lib/types";

export interface FirstLook {
  name: string;
  facts: string[];
  notes: string[];
  suggestions: string[];
  structured?: FirstLookStructured;
}

/** Shown right after an upload: what Munshi understood (no AI involved) and questions to ask. */
export function FirstLookCard({ look: raw, busy, onAsk, onClose }: { look: FirstLook; busy: boolean; onAsk: (q: string) => void; onClose: () => void }) {
  const { t } = useT();
  const s = raw.structured;
  const fmt = { dmy: t("first.fmtDmy"), mdy: t("first.fmtMdy"), ymd: t("first.fmtYmd") };
  const look = s
    ? {
        name: raw.name,
        facts: [
          t("first.rows", { n: s.rows.toLocaleString("en-IN") }),
          ...(s.range ? [t("first.range", s.range)] : []),
          ...(s.total ? [t("first.total", s.total)] : []),
        ],
        notes: s.notes.map((n) =>
          n.kind === "dates" ? t("first.noteDates", { col: n.col, fmt: fmt[n.fmt ?? "dmy"] }) : t("first.noteNumbers", { col: n.col }),
        ),
        suggestions: s.suggestions.map((q) =>
          q.kind === "top"
            ? t("first.sugTop", { cat: q.cat ?? "", money: q.money ?? "" })
            : q.kind === "month"
              ? t("first.sugMonth", { money: q.money ?? "" })
              : q.kind === "by"
                ? t("first.sugBy", { cat: q.cat ?? "", money: q.money ?? "" })
                : t("first.sugCount", { cat: q.cat ?? "" }),
        ),
      }
    : raw;
  return (
    <div className="ledger-card relative px-5 py-5 sm:px-7">
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 h-8 w-8 text-ink-soft hover:text-sindoor">
        ×
      </button>
      <p className="eyebrow">{t("first.title", { name: look.name })}</p>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-sm text-neel">
        {look.facts.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      {look.notes.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-semibold text-ink">{t("first.understood")}</p>
          <ul className="mt-1 space-y-0.5 text-sm text-ink-soft">
            {look.notes.map((n) => (
              <li key={n}>✓ {n}</li>
            ))}
          </ul>
        </div>
      )}
      {look.suggestions.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="self-center text-xs font-semibold text-ink">{t("first.ask")}:</span>
          {look.suggestions.map((q) => (
            <button
              key={q}
              type="button"
              disabled={busy}
              onClick={() => onAsk(q)}
              className="rounded-full border border-zari/60 bg-ivory px-3 py-1.5 text-sm text-ink hover:border-mor/60 hover:bg-mor/10 disabled:opacity-60"
            >
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
