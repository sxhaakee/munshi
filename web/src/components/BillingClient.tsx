"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { ApiError, getMe, getPlans, getStoredToken, subscribe } from "@/lib/api";
import { FALLBACK_PLANS, formatInr, formatNumber, formatPlanName } from "@/lib/plans";
import type { MeResponse, PaidPlanId, Plan } from "@/lib/types";
import { BrandLogo } from "./BrandLogo";

interface RazorpaySuccessPayload {
  razorpay_payment_id?: string;
  razorpay_subscription_id?: string;
  razorpay_signature?: string;
}

interface RazorpayOptions {
  key: string;
  subscription_id: string;
  name: string;
  description?: string;
  prefill?: {
    name?: string;
    email?: string;
  };
  handler: (response: RazorpaySuccessPayload) => void;
  theme?: {
    color?: string;
  };
}

interface RazorpayInstance {
  open: () => void;
}

type RazorpayConstructor = new (options: RazorpayOptions) => RazorpayInstance;

function getRazorpayConstructor(): RazorpayConstructor | null {
  if (typeof window === "undefined") {
    return null;
  }
  const win = window as Window & { Razorpay?: RazorpayConstructor };
  return typeof win.Razorpay === "function" ? win.Razorpay : null;
}

export function BillingClient() {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [plans, setPlans] = useState<Plan[]>(FALLBACK_PLANS);
  const [loading, setLoading] = useState(true);
  const [subscribingPlan, setSubscribingPlan] = useState<PaidPlanId | null>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const pollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current !== null) {
        window.clearInterval(pollTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      const token = getStoredToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const [meRes, plansRes] = await Promise.all([
          getMe(),
          getPlans().catch(() => FALLBACK_PLANS),
        ]);
        if (!active) {
          return;
        }
        setMe(meRes);
        if (plansRes.length > 0) {
          setPlans(plansRes);
        }
      } catch {
        // 401 redirects to /login via api.ts
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [router]);

  function startPollingMe(targetPlan: PaidPlanId) {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
    }

    let attempts = 0;
    const maxAttempts = 10; // Every 3s for up to 30s.

    pollTimerRef.current = window.setInterval(async () => {
      attempts += 1;
      try {
        const latest = await getMe();
        setMe(latest);
        if (latest.plan === targetPlan || attempts >= maxAttempts) {
          if (pollTimerRef.current !== null) {
            window.clearInterval(pollTimerRef.current);
            pollTimerRef.current = null;
          }
          if (latest.plan === targetPlan) {
            setStatusMessage(`Your plan has been upgraded to ${formatPlanName(targetPlan)}.`);
          }
        }
      } catch {
        if (attempts >= maxAttempts && pollTimerRef.current !== null) {
          window.clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
        }
      }
    }, 3000);
  }

  async function handleUpgrade(planId: PaidPlanId) {
    setError(null);
    setStatusMessage(null);
    setSubscribingPlan(planId);

    try {
      const sub = await subscribe(planId);
      const Razorpay = getRazorpayConstructor();
      if (!Razorpay) {
        if (sub.short_url) {
          window.open(sub.short_url, "_blank", "noopener,noreferrer");
          setStatusMessage("Payment received, your plan updates in a few seconds");
          startPollingMe(planId);
          return;
        }
        setError(
          scriptReady
            ? "Razorpay Checkout is unavailable in this browser."
            : "Payment checkout script is still loading. Please try again in a moment.",
        );
        return;
      }

      const rzp = new Razorpay({
        key: sub.key_id,
        subscription_id: sub.subscription_id,
        name: "Munshi",
        description: `${formatPlanName(planId)} subscription`,
        prefill: me ? { name: me.name, email: me.email } : undefined,
        theme: { color: "#B3261E" },
        handler: () => {
          setStatusMessage("Payment received, your plan updates in a few seconds");
          startPollingMe(planId);
        },
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Could not initiate subscription.");
    } finally {
      setSubscribingPlan(null);
    }
  }

  return (
    <div className="min-h-screen bg-khadi text-ink">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
        onError={() => setError("Unable to load Razorpay Checkout script.")}
      />

      <header className="border-b border-ink/15 bg-transparent">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <BrandLogo href="/app" />
          <Link
            href="/app"
            className="rounded-[2px] border border-zari/60 bg-khadi px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-sindoor hover:bg-khadi-deep"
          >
            Back to workspace
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-neel">
          Billing &amp; Plan
        </h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          Manage your Munshi subscription and monthly usage limits.
        </p>

        {statusMessage && (
          <div
            role="status"
            className="mt-6 rounded-[2px] border border-mor/35 bg-mor/10 px-4 py-3 text-sm text-ink"
          >
            {statusMessage}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-[2px] border border-sindoor/35 bg-sindoor/10 px-4 py-3 text-sm text-sindoor"
          >
            {error}
          </div>
        )}

        {loading || !me ? (
          <div className="mt-8 rounded-[2px] border border-zari/50 bg-ivory p-6 text-sm text-ink-soft">
            Loading billing details...
          </div>
        ) : (
          <>
            <section className="mt-6 rounded-[2px] border border-zari/55 bg-ivory p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
                    Current plan
                  </span>
                  <div className="mt-1 flex items-center gap-2.5">
                    <span className="font-display text-2xl font-semibold text-neel">
                      {formatPlanName(me.plan)}
                    </span>
                    <span className="rounded-full border border-mor/30 bg-mor/10 px-2.5 py-0.5 text-xs font-medium text-mor">
                      Active
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 text-sm">
                  <div>
                    <div className="text-xs text-ink-soft">Questions this month</div>
                    <div className="mt-1 font-mono font-medium text-ink">
                      {formatNumber(me.usage.questions_used)} / {formatNumber(me.usage.questions_limit)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-ink-soft">Datasets uploaded</div>
                    <div className="mt-1 font-mono font-medium text-ink">
                      {formatNumber(me.usage.datasets_used)} / {formatNumber(me.usage.datasets_limit)}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="mt-8 grid gap-6 md:grid-cols-3">
              {plans.map((plan) => {
                const isCurrent = me.plan === plan.id;
                const isPaid = plan.id === "pro" || plan.id === "business";
                const paidId = isPaid ? (plan.id as PaidPlanId) : null;

                return (
                  <div
                    key={plan.id}
                    className={`flex flex-col justify-between rounded-[2px] border bg-ivory p-6 ${
                      isCurrent
                        ? "border-zari ring-1 ring-zari/45"
                        : "border-zari/45"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-display text-xl font-semibold text-neel">{plan.name}</h2>
                        {isCurrent && (
                          <span className="rounded-full border border-mor/30 bg-mor/10 px-2.5 py-0.5 text-xs font-medium text-mor">
                            Current
                          </span>
                        )}
                      </div>

                      <div className="mt-4 flex items-baseline gap-1 border-b border-zari/30 pb-4">
                        <span className="font-mono text-3xl font-semibold tracking-tight text-ink">
                          {formatInr(plan.price_inr)}
                        </span>
                        {plan.price_inr > 0 && (
                          <span className="text-sm text-ink-soft">/mo</span>
                        )}
                      </div>

                      <ul className="mt-5 space-y-2.5 text-sm text-ink-soft">
                        <li>{formatNumber(plan.questions_per_month)} questions / month</li>
                        <li>
                          Up to {formatNumber(plan.max_datasets)}{" "}
                          {plan.max_datasets === 1 ? "dataset" : "datasets"}
                        </li>
                        <li>Up to {formatNumber(plan.max_rows)} rows per dataset</li>
                      </ul>
                    </div>

                    <div className="mt-8">
                      {isCurrent ? (
                        <button
                          type="button"
                          disabled
                          className="w-full rounded-[2px] border border-zari/40 bg-khadi px-4 py-2.5 text-sm font-medium text-ink-soft"
                        >
                          Current plan
                        </button>
                      ) : paidId ? (
                        <button
                          type="button"
                          disabled={subscribingPlan !== null}
                          onClick={() => void handleUpgrade(paidId)}
                          className="btn-sindoor w-full rounded-[2px] px-4 py-2.5 text-sm font-medium disabled:opacity-60"
                        >
                          {subscribingPlan === paidId
                            ? "Opening checkout..."
                            : `Upgrade to ${plan.name}`}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="w-full rounded-[2px] border border-zari/40 bg-khadi px-4 py-2.5 text-sm font-medium text-ink-soft"
                        >
                          Included by default
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
