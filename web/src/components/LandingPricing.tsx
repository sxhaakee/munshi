"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getPlans } from "@/lib/api";
import { FALLBACK_PLANS, formatInr, formatNumber } from "@/lib/plans";
import type { Plan } from "@/lib/types";

export function LandingPricing() {
  const [plans, setPlans] = useState<Plan[]>(FALLBACK_PLANS);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const fetched = await getPlans();
        if (active && Array.isArray(fetched) && fetched.length > 0) {
          setPlans(fetched);
          setIsLive(true);
        }
      } catch {
        // Keep fallback pricing table when backend is offline.
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="pricing" className="py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
            Simple, predictable pricing
          </h2>
          <p className="mt-3 text-base text-stone-600">
            Start free with 50 questions a month. Upgrade when your team needs more volume and larger sheets.
            {isLive ? " Live plan rates loaded from Munshi." : ""}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {plans.map((plan) => {
            const highlighted = plan.id === "pro";
            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-xl border bg-white p-6 ${
                  highlighted
                    ? "border-emerald-600 ring-1 ring-emerald-600/20"
                    : "border-stone-200"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-stone-900">{plan.name}</h3>
                    {highlighted && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                        Most popular
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-semibold tracking-tight text-stone-900">
                      {formatInr(plan.price_inr)}
                    </span>
                    {plan.price_inr > 0 && (
                      <span className="text-sm text-stone-500">/mo</span>
                    )}
                  </div>

                  <ul className="mt-6 space-y-3 text-sm text-stone-600">
                    <li className="flex items-center gap-2.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                      <span>{formatNumber(plan.questions_per_month)} questions / month</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                      <span>
                        Up to {formatNumber(plan.max_datasets)}{" "}
                        {plan.max_datasets === 1 ? "dataset" : "datasets"}
                      </span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                      <span>Up to {formatNumber(plan.max_rows)} rows per dataset</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/signup"
                  className={`mt-8 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    highlighted
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "border border-stone-300 bg-white text-stone-900 hover:bg-stone-50"
                  }`}
                >
                  {plan.price_inr === 0 ? "Start for free" : `Get started with ${plan.name}`}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
