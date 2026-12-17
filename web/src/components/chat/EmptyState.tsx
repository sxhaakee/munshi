"use client";

import { useT } from "@/lib/i18n";
import { MunshiAvatar } from "../ChatMessage";
import type { AttachAction } from "./Composer";

interface EmptyStateProps {
  name?: string;
  hasData: boolean;
  suggestions: string[];
  busy: boolean;
  onAsk: (q: string) => void;
  onAttach: (a: AttachAction) => void;
}

/** First screen of a chat: a personal greeting, then either ways to add data or questions to try. */
export function EmptyState({ name, hasData, suggestions, busy, onAsk, onAttach }: EmptyStateProps) {
  const { t } = useT();
  const first = name?.trim().split(/\s+/)[0];
  const cards: { id: AttachAction; title: string; desc: string }[] = [
    { id: "sheet", title: t("empty.cardUploadTitle"), desc: t("empty.cardUploadDesc") },
    { id: "photo", title: t("empty.cardPhotoTitle"), desc: t("empty.cardPhotoDesc") },
    { id: "demo", title: t("empty.cardDemoTitle"), desc: t("empty.cardDemoDesc") },
  ];
  const asks = suggestions.length ? suggestions : [t("empty.ex1"), t("empty.ex2"), t("empty.ex3"), t("empty.ex4")];

  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center py-8 text-center">
      <MunshiAvatar size={76} />
      <h1 className="font-display mt-5 text-[1.9rem] font-semibold leading-tight text-neel sm:text-4xl">
        {first ? t("empty.greeting", { name: first }) : t("empty.greetingNoName")}
      </h1>
      <p className="mt-3 max-w-lg text-base leading-7 text-ink-soft">{t("empty.sub")}</p>

      {!hasData ? (
        <>
          <p className="mt-8 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">{t("empty.noDataTitle")}</p>
          <div className="mt-3 grid w-full max-w-2xl gap-3 sm:grid-cols-3">
            {cards.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onAttach(c.id)}
                className={`group rounded-[6px] border px-4 py-4 text-left transition-colors ${i === 0 ? "border-sindoor/60 bg-sindoor/[0.06] hover:bg-sindoor/[0.1]" : "border-zari/60 bg-ivory hover:border-sindoor/50"}`}
              >
                <span className="block font-display text-lg font-semibold text-neel group-hover:text-sindoor">{c.title}</span>
                <span className="mt-1 block text-sm leading-5 text-ink-soft">{c.desc}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="mt-8 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">{t("empty.tryAsking")}</p>
          <div className="mt-3 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
            {asks.slice(0, 4).map((q) => (
              <button
                key={q}
                type="button"
                disabled={busy}
                onClick={() => onAsk(q)}
                className="rounded-[6px] border border-zari/60 bg-ivory px-4 py-3 text-left text-[0.95rem] text-ink transition-colors hover:border-mor/60 hover:bg-mor/[0.06] disabled:opacity-60"
              >
                {q}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
