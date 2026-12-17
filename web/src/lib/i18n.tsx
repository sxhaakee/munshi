"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import en from "@/locales/en.json";

export type Dict = Record<keyof typeof en, string>;
export type StringKey = keyof typeof en;

export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "hi", name: "हिन्दी" },
  { code: "kn", name: "ಕನ್ನಡ" },
  { code: "ta", name: "தமிழ்" },
  { code: "te", name: "తెలుగు" },
  { code: "ml", name: "മലയാളം" },
  { code: "mr", name: "मराठी" },
  { code: "bn", name: "বাংলা" },
  { code: "gu", name: "ગુજરાતી" },
  { code: "pa", name: "ਪੰਜਾਬੀ" },
] as const;
export type LangCode = (typeof LANGUAGES)[number]["code"];

const LOADERS: Record<Exclude<LangCode, "en">, () => Promise<{ default: Partial<Dict> }>> = {
  hi: () => import("@/locales/hi.json"),
  kn: () => import("@/locales/kn.json"),
  ta: () => import("@/locales/ta.json"),
  te: () => import("@/locales/te.json"),
  ml: () => import("@/locales/ml.json"),
  mr: () => import("@/locales/mr.json"),
  bn: () => import("@/locales/bn.json"),
  gu: () => import("@/locales/gu.json"),
  pa: () => import("@/locales/pa.json"),
};

const STORAGE_KEY = "munshi_lang";
const isLang = (v: string | null | undefined): v is LangCode => LANGUAGES.some((l) => l.code === v);

function initialLang(): LangCode {
  if (typeof window === "undefined") return "en";
  const saved = localStorage.getItem(STORAGE_KEY);
  if (isLang(saved)) return saved;
  const nav = navigator.language?.slice(0, 2);
  return isLang(nav) ? nav : "en";
}

type Ctx = { lang: LangCode; setLang: (l: LangCode) => void; t: (key: StringKey, vars?: Record<string, string | number>) => string };
const I18nContext = createContext<Ctx | null>(null);

/** UI language for the app (workspace, auth). Answers follow it too (sent with each question). */
const LANG_EVENT = "munshi-lang";
function subscribeLang(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(LANG_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(LANG_EVENT, cb);
  };
}

/** UI language for the app (workspace, auth). Answers follow it too (sent with each question). */
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore<LangCode>(subscribeLang, initialLang, () => "en");
  const [loaded, setLoaded] = useState<{ lang: LangCode; dict: Partial<Dict> }>({ lang: "en", dict: {} });
  const dict = useMemo<Partial<Dict>>(() => (loaded.lang === lang ? loaded.dict : {}), [loaded, lang]);

  useEffect(() => {
    document.documentElement.lang = lang === "en" ? "en-IN" : lang;
    if (lang === "en") return;
    let alive = true;
    LOADERS[lang]()
      .then((m) => alive && setLoaded({ lang, dict: m.default }))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [lang]);

  const setLang = useCallback((l: LangCode) => {
    localStorage.setItem(STORAGE_KEY, l);
    window.dispatchEvent(new Event(LANG_EVENT));
  }, []);

  const t = useCallback(
    (key: StringKey, vars?: Record<string, string | number>) => {
      let s = dict[key] ?? en[key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
      return s;
    },
    [dict],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useT() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useT must be used inside LanguageProvider");
  return ctx;
}

export function LanguagePicker({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useT();
  return (
    <label className={`flex items-center justify-between gap-3 text-xs text-ink-soft ${className}`}>
      <span className="font-mono uppercase tracking-[0.14em]">{t("side.language")}</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as LangCode)}
        className="rounded-[2px] border border-zari/60 bg-ivory px-2 py-1.5 text-sm text-ink focus:border-sindoor focus:outline-none"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.name}
          </option>
        ))}
      </select>
    </label>
  );
}
