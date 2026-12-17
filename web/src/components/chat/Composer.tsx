"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { VoiceButton } from "../VoiceButton";

export type AttachAction = "sheet" | "photo" | "gsheet" | "demo";

interface ComposerProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onAttach: (a: AttachAction) => void;
  busy: boolean;
}

const ITEMS: { id: AttachAction; icon: React.ReactNode; key: "side.uploadSheet" | "side.photoBill" | "side.googleSheet" | "side.demo" }[] = [
  {
    id: "sheet",
    key: "side.uploadSheet",
    icon: <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h8" />,
  },
  {
    id: "photo",
    key: "side.photoBill",
    icon: (
      <>
        <path d="M4 7h3l2-3h6l2 3h3v13H4z" />
        <circle cx="12" cy="13" r="3.5" />
      </>
    ),
  },
  {
    id: "gsheet",
    key: "side.googleSheet",
    icon: <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />,
  },
  { id: "demo", key: "side.demo", icon: <path d="M4 19V5M4 19h16M8 15v-4M12 15V8M16 15v-6" /> },
];

/** Question box: + (add data) · growing text field · voice · send. Enter sends, Shift+Enter adds a line. */
export function Composer({ value, onChange, onSubmit, onAttach, busy }: ComposerProps) {
  const { t } = useT();
  const [menu, setMenu] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [value]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => !wrap.current?.contains(e.target as Node) && setMenu(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [menu]);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="relative flex items-end gap-1.5 rounded-[18px] border border-ink/25 bg-ivory p-1.5 shadow-[0_10px_30px_-18px_rgba(31,26,23,0.45)] focus-within:border-sindoor/70"
      >
        <div ref={wrap} className="relative">
          <button
            type="button"
            onClick={() => setMenu((v) => !v)}
            aria-label={t("composer.addData")}
            aria-expanded={menu}
            title={t("composer.addData")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-khadi-deep"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={`transition-transform ${menu ? "rotate-45" : ""}`}>
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
          {menu && (
            <div role="menu" className="ledger-slip absolute bottom-full left-0 z-30 mb-2 w-64 overflow-hidden py-1">
              {ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenu(false);
                    onAttach(item.id);
                  }}
                  className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left text-sm text-ink hover:bg-khadi-deep"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="text-sindoor">
                    {item.icon}
                  </svg>
                  {t(item.key)}
                </button>
              ))}
            </div>
          )}
        </div>

        <textarea
          ref={area}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              onSubmit();
            }
          }}
          disabled={busy}
          placeholder={busy ? t("composer.thinking") : t("composer.placeholder")}
          aria-label={t("composer.placeholder")}
          className="max-h-42 min-h-10 min-w-0 flex-1 resize-none border-0 bg-transparent px-1 py-2 text-base leading-6 text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-0 disabled:opacity-70"
        />

        <VoiceButton disabled={busy} onText={(text) => onChange(value.trim() ? `${value.trim()} ${text}` : text)} />

        <button
          type="submit"
          disabled={busy || value.trim().length === 0}
          aria-label={t("composer.send")}
          title={t("composer.send")}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sindoor text-khadi transition-opacity disabled:opacity-35"
        >
          {busy ? (
            <span className="h-3 w-3 rounded-[2px] bg-khadi motion-safe:animate-pulse" />
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          )}
        </button>
      </form>
      <p className="mt-1.5 text-center text-[0.7rem] text-ink-soft">{t("composer.disclaimer")}</p>
    </div>
  );
}
