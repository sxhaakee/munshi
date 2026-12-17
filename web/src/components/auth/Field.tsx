"use client";

import { useT } from "@/lib/i18n";
import { useState } from "react";

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  hint?: React.ReactNode;
}

const inputClass =
  "block w-full border-0 border-b-[1.5px] border-ink/55 bg-transparent px-0.5 py-2.5 text-base text-ink placeholder:text-ink-soft/55 transition-colors focus:border-sindoor focus:outline-none focus:ring-0 sm:text-[0.95rem]";

/** Ledger-line input: a label above a single inked rule, like writing in the bahi. */
export function Field({ id, label, hint, type = "text", ...rest }: FieldProps) {
  const { t } = useT();
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
        </label>
        {hint}
      </div>
      <div className="relative mt-1">
        <input id={id} name={id} type={isPassword && shown ? "text" : type} className={`${inputClass} ${isPassword ? "pr-14" : ""}`} {...rest} />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown((v) => !v)}
            className="absolute bottom-2 right-0 px-1 py-0.5 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-ink-soft hover:text-sindoor"
            aria-label={shown ? "Hide password" : "Show password"}
          >
            {shown ? t("auth.hide") : t("auth.show")}
          </button>
        )}
      </div>
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="border-l-[3px] border-sindoor bg-sindoor/[0.07] px-3 py-2.5 text-sm text-sindoor-deep">
      {message}
    </p>
  );
}

export function errorText(err: unknown): string {
  if (err && typeof err === "object" && "detail" in err && typeof (err as { detail: unknown }).detail === "string") {
    return (err as { detail: string }).detail;
  }
  if (err instanceof TypeError) return "Couldn't reach Munshi. Check your internet and try again in a moment.";
  if (err instanceof Error) return err.message;
  return "Something went wrong. Please try again.";
}
