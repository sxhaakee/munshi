"use client";

import { useState } from "react";
import { useT } from "@/lib/i18n";

/** Paste a Google Sheets link (shared as "Anyone with the link") to import it as a table. */
export function GoogleSheetDialog({ busy, error, onCancel, onImport }: { busy: boolean; error: string | null; onCancel: () => void; onImport: (url: string) => void }) {
  const { t } = useT();
  const [url, setUrl] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="gsheet-title">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (url.trim()) onImport(url.trim());
        }}
        className="ledger-slip w-full max-w-lg bg-ivory px-5 py-6 sm:px-6"
      >
        <h2 id="gsheet-title" className="font-display text-2xl font-semibold text-neel">
          {t("sheet.title")}
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-soft">{t("sheet.sub")}</p>
        <input
          autoFocus
          type="url"
          inputMode="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={t("sheet.placeholder")}
          className="mt-4 w-full border-0 border-b-[1.5px] border-ink/55 bg-transparent px-0.5 py-2.5 text-base focus:border-sindoor focus:outline-none"
        />
        {error && (
          <p role="alert" className="mt-3 text-sm text-sindoor">
            {error}
          </p>
        )}
        <div className="mt-6 flex gap-3 sm:justify-end">
          <button type="button" onClick={onCancel} className="btn-ink flex-1 px-4 py-2.5 text-sm font-semibold sm:flex-none">
            {t("photo.cancel")}
          </button>
          <button type="submit" disabled={busy || !url.trim()} className="btn-sindoor flex-1 px-5 py-2.5 text-sm font-semibold disabled:opacity-60 sm:flex-none">
            {busy ? t("sheet.importing") : t("sheet.import")}
          </button>
        </div>
      </form>
    </div>
  );
}
