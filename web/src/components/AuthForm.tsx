"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, login, setStoredToken, signup } from "@/lib/api";
import { BrandLogo } from "./BrandLogo";

interface AuthFormProps {
  mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
      if (err instanceof ApiError) {
        setError(err.detail);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to reach the server. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-khadi px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <BrandLogo />
        </div>

        <div className="relative overflow-hidden rounded-[2px] border border-zari/65 bg-ivory p-6 shadow-[0_14px_34px_-14px_rgba(31,26,23,0.16)] sm:p-8">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sindoor via-zari to-mor"
          />
          <h1 className="font-display text-2xl font-semibold tracking-tight text-neel">
            {isSignup ? "Create your Munshi account" : "Sign in to Munshi"}
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            {isSignup
              ? "Start with 50 free questions a month."
              : "Welcome back. Enter your email and password to continue."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isSignup && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-ink">
                  Full name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Asha Rao"
                  className="mt-1.5 block w-full rounded-[2px] border border-zari/60 bg-ivory/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 focus:border-sindoor focus:outline-none focus:ring-2 focus:ring-haldi/35"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-ink">
                Work email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="asha@company.in"
                className="mt-1.5 block w-full rounded-[2px] border border-zari/60 bg-ivory/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 focus:border-sindoor focus:outline-none focus:ring-2 focus:ring-haldi/35"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-ink">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete={isSignup ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignup ? "At least 8 characters" : "Enter your password"}
                className="mt-1.5 block w-full rounded-[2px] border border-zari/60 bg-ivory/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 focus:border-sindoor focus:outline-none focus:ring-2 focus:ring-haldi/35"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-[2px] border border-sindoor/35 bg-sindoor/10 px-3.5 py-2.5 text-sm text-sindoor"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-sindoor mt-2 inline-flex w-full items-center justify-center rounded-[2px] px-4 py-2.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? isSignup
                  ? "Creating account..."
                  : "Signing in..."
                : isSignup
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-soft">
            {isSignup ? (
              <>
                Already have an account?{" "}
                <Link href="/login" className="link-haldi font-medium text-ink">
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New to Munshi?{" "}
                <Link href="/signup" className="link-haldi font-medium text-ink">
                  Create a free account
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
