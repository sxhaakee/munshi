"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { forgotPassword, resetPassword, setStoredToken } from "@/lib/api";
import { useSlowHint } from "../AuthForm";
import { AuthShell } from "./AuthShell";
import { Field, FormError, errorText } from "./Field";

export function ForgotPasswordForm() {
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
      eyebrow="Chaabi kho gayi?"
      title="Reset your password"
      subtitle="Tell us your email. Munshi ji will send a one-time link to your inbox (Gmail or any other)."
    >
      {sent ? (
        <div role="status" className="space-y-4">
          <span className="stamp stamp--mor">Link sent</span>
          <p className="text-[0.95rem] leading-6 text-ink">
            If <strong className="font-semibold">{email}</strong> has a Munshi account, a reset link is on its way. It
            works once, for 30 minutes.
          </p>
          <p className="text-sm leading-6 text-ink-soft">
            Not there in two minutes? Check Spam or Promotions, or{" "}
            <button type="button" onClick={() => setSent(false)} className="link-haldi font-semibold text-ink">
              try again
            </button>
            .
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <Field
            id="email"
            label="Email"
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
            {submitting ? "Sending…" : "Send reset link"}
          </button>
          {slow && (
            <p className="text-center text-xs text-ink-soft" role="status">
              Munshi ji is waking up. The first request can take up to a minute.
            </p>
          )}
        </form>
      )}
      <p className="mt-8 border-t border-dashed border-ink/25 pt-5 text-center text-sm text-ink-soft">
        Remembered it?{" "}
        <Link href="/login" className="link-haldi font-semibold text-ink">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export function ResetPasswordForm() {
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
      setError("The two passwords don't match.");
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
      eyebrow="Nayi chaabi"
      title="Choose a new password"
      subtitle="At least 8 characters. You'll be signed in straight after."
    >
      {!token ? (
        <div className="space-y-4">
          <FormError message="This page needs the link from your reset email." />
          <Link href="/forgot-password" className="btn-sindoor inline-flex w-full justify-center px-4 py-3.5 font-semibold">
            Get a new link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <Field
            id="password"
            label="New password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
          />
          <Field
            id="confirm"
            label="Type it again"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Same as above"
          />
          <FormError message={error} />
          <button
            type="submit"
            disabled={submitting}
            className="btn-sindoor inline-flex w-full items-center justify-center px-4 py-3.5 text-base font-semibold disabled:opacity-70"
          >
            {submitting ? "Saving…" : "Save and sign in"}
          </button>
          {error?.includes("expired") && (
            <p className="text-center text-sm">
              <Link href="/forgot-password" className="link-haldi font-semibold text-ink">
                Send me a new link
              </Link>
            </p>
          )}
        </form>
      )}
    </AuthShell>
  );
}
