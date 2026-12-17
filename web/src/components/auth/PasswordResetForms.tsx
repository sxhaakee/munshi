"use client";

import { useT } from "@/lib/i18n";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { forgotPassword, resetPassword, setStoredToken } from "@/lib/api";
import { useSlowHint } from "../AuthForm";
import { AuthShell } from "./AuthShell";
import { Field, FormError, errorText } from "./Field";

export function ForgotPasswordForm() {
  const { t } = useT();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const slow = useSlowHint(submitting);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow={t("auth.forgotEyebrow")}
      title={t("auth.forgotTitle")}
      subtitle={t("auth.forgotSub")}
    >
      {sent ? (
        <div role="status" className="space-y-4">
          <span className="stamp stamp--mor">{t("auth.linkSent")}</span>
          <p className="text-[0.95rem] leading-6 text-ink">
            {t("auth.linkSentBody", { email })}
          </p>
          <p className="text-sm leading-6 text-ink-soft">
            {t("auth.checkSpam")}{" "}
            <button type="button" onClick={() => setSent(false)} className="link-haldi font-semibold text-ink">
              {t("auth.tryAgain")}
            </button>
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <Field
            id="email"
            label={t("auth.email")}
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="asha@gmail.com"
          />
          <FormError message={error} />
          <button
            type="submit"
            disabled={submitting}
            className="btn-sindoor inline-flex w-full items-center justify-center px-4 py-3.5 text-base font-semibold disabled:opacity-70"
          >
            {submitting ? t("auth.sending") : t("auth.sendLink")}
          </button>
          {slow && (
            <p className="text-center text-xs text-ink-soft" role="status">
              {t("auth.waking")}
            </p>
          )}
        </form>
      )}
      <p className="mt-8 border-t border-dashed border-ink/25 pt-5 text-center text-sm text-ink-soft">
        {t("auth.remembered")}{" "}
        <Link href="/login" className="link-haldi font-semibold text-ink">
          {t("auth.backToSignIn")}
        </Link>
      </p>
    </AuthShell>
  );
}

export function ResetPasswordForm() {
  const { t } = useT();
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError(t("auth.mismatch"));
      return;
    }
    setSubmitting(true);
    try {
      const res = await resetPassword(token, password);
      setStoredToken(res.access_token);
      router.push("/app");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow={t("auth.resetEyebrow")}
      title={t("auth.resetTitle")}
      subtitle={t("auth.resetSub")}
    >
      {!token ? (
        <div className="space-y-4">
          <FormError message={t("auth.needLink")} />
          <Link href="/forgot-password" className="btn-sindoor inline-flex w-full justify-center px-4 py-3.5 font-semibold">
            {t("auth.newLink")}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <Field
            id="password"
            label={t("auth.newPassword")}
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("auth.passwordNew")}
          />
          <Field
            id="confirm"
            label={t("auth.confirmPassword")}
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder={t("auth.passwordNew")}
          />
          <FormError message={error} />
          <button
            type="submit"
            disabled={submitting}
            className="btn-sindoor inline-flex w-full items-center justify-center px-4 py-3.5 text-base font-semibold disabled:opacity-70"
          >
            {submitting ? t("auth.saving") : t("auth.saveSignIn")}
          </button>
          {error?.includes("expired") && (
            <p className="text-center text-sm">
              <Link href="/forgot-password" className="link-haldi font-semibold text-ink">
                {t("auth.newLink")}
              </Link>
            </p>
          )}
        </form>
      )}
    </AuthShell>
  );
}
