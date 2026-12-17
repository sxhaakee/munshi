"use client";

import { useT } from "@/lib/i18n";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { login, setStoredToken, signup } from "@/lib/api";
import { AuthShell } from "./auth/AuthShell";
import { Field, FormError, errorText } from "./auth/Field";

interface AuthFormProps {
  mode: "login" | "signup";
}

/** Shows a gentle note if the server takes long (free hosting can need a moment to wake). */
export function useSlowHint(active: boolean, afterMs = 4000) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setSlow(true), afterMs);
    return () => {
      clearTimeout(t);
      setSlow(false);
    };
  }, [active, afterMs]);
  return slow;
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const slow = useSlowHint(submitting);
  const { t } = useT();

  const isSignup = mode === "signup";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = isSignup
        ? await signup({ name: name.trim(), email: email.trim(), password })
        : await login({ email: email.trim(), password });
      setStoredToken(response.access_token);
      router.push("/app");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow={isSignup ? t("auth.signupEyebrow") : t("auth.loginEyebrow")}
      title={isSignup ? t("auth.signupTitle") : t("auth.loginTitle")}
      subtitle={isSignup ? t("auth.signupSub") : t("auth.loginSub")}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {isSignup && (
          <Field
            id="name"
            label={t("auth.name")}
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Asha Rao"
          />
        )}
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
        <Field
          id="password"
          label={t("auth.password")}
          type="password"
          required
          minLength={isSignup ? 8 : undefined}
          autoComplete={isSignup ? "new-password" : "current-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={isSignup ? t("auth.passwordNew") : t("auth.passwordCurrent")}
          hint={
            !isSignup && (
              <Link href="/forgot-password" className="link-haldi text-sm text-ink-soft">
                {t("auth.forgot")}
              </Link>
            )
          }
        />

        <FormError message={error} />

        <button
          type="submit"
          disabled={submitting}
          className="btn-sindoor inline-flex w-full items-center justify-center px-4 py-3.5 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (isSignup ? t("auth.creating") : t("auth.signingIn")) : isSignup ? t("auth.create") : t("auth.signIn")}
        </button>
        {slow && (
          <p className="text-center text-xs text-ink-soft" role="status">
            {t("auth.waking")}
          </p>
        )}
      </form>

      <p className="mt-8 border-t border-dashed border-ink/25 pt-5 text-center text-sm text-ink-soft">
        {isSignup ? (
          <>
            {t("auth.haveAccount")}{" "}
            <Link href="/login" className="link-haldi font-semibold text-ink">
              {t("auth.signIn")}
            </Link>
          </>
        ) : (
          <>
            {t("auth.newHere")}{" "}
            <Link href="/signup" className="link-haldi font-semibold text-ink">
              {t("auth.createFree")}
            </Link>
          </>
        )}
      </p>
      {isSignup && (
        <p className="mt-4 text-center text-xs leading-5 text-ink-soft">
          {t("auth.dataYours")}
        </p>
      )}
    </AuthShell>
  );
}
