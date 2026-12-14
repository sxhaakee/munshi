"use client";

import { useEffect, useRef, useState } from "react";
import { getPlans } from "@/lib/api";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { FALLBACK_PLANS } from "@/lib/plans";
import type { Plan } from "@/lib/types";
import { MunshiJi } from "./landing/MunshiJi";
import { LedgerPricingCard } from "@/components/landing/LedgerPricingCard";

export function LandingPricing() {
  const [plans, setPlans] = useState<Plan[]>(FALLBACK_PLANS);
  const [isLive, setIsLive] = useState(false);
  const scopeRef = useRef<HTMLElement>(null);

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

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        gsap.from("[data-pricing-card]", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: "expo.out",
          scrollTrigger: {
            trigger: "[data-pricing-grid]",
            start: "top 92%",
            once: true,
            refreshPriority: 3,
          },
        });

        // Circular sindoor "शुभ" rubber stamp thumps onto the Pro card when in view
        gsap.fromTo(
          "[data-pro-stamp]",
          { scale: 1.4, opacity: 0, rotation: -18 },
          {
            scale: 1,
            opacity: 0.9,
            rotation: -9,
            duration: 0.36,
            delay: 0.95, // lands just after Munshi ji presses his stamp
            ease: "back.out(1.9)",
            scrollTrigger: {
              trigger: "[data-pricing-grid]",
              start: "top 88%",
              once: true,
              refreshPriority: 3,
            },
          },
        );
      });
    },
    { scope: scopeRef },
  );

  return (
    <section
      id="pricing"
      ref={scopeRef}
      className="bg-khadi-deep/40 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sindoor">
            Pricing
          </span>
          <h2 className="font-display mt-2.5 text-3xl font-semibold tracking-tight text-neel sm:text-4xl">
            Simple, predictable pricing in INR.
          </h2>
          <p className="mt-3 text-base text-ink-soft">
            Start free with 50 questions a month. Upgrade when your team needs more
            volume and larger sheets.
            {isLive ? " Live plan rates loaded from Munshi." : ""}
          </p>
        </div>
        <MunshiJi
          pose="stamp"
          alt="Munshi ji presses a red rubber stamp"
          say="Pro pe shubh mohar!"
          bubbleSide="left"
          className="w-52 self-center sm:w-60 md:self-end"
        />
        </div>

        <div
          data-pricing-grid
          className="mt-10 grid gap-6 md:grid-cols-3"
        >
          {plans.map((plan) => (
            <LedgerPricingCard
              key={plan.id}
              plan={plan}
              highlighted={plan.id === "pro"}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
