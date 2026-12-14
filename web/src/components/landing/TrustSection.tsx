"use client";

import { useRef } from "react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { MunshiJi } from "./MunshiJi";

const TRUST_CARDS = [
  {
    tag: "DuckDB · read_only=True",
    title: "Read-only by design",
    description:
      "Every query runs through a strict SQL guard that permits only single SELECT statements on your uploaded tables. No inserts, drops, or file access.",
  },
  {
    tag: "Zero PII exposure",
    title: "Personal data never reaches the AI",
    description:
      "Columns holding emails, phone numbers, Aadhaar, or PAN are stripped of sample values before indexing and blocked from generated queries.",
  },
  {
    tag: "Full audit trail",
    title: "Every step logged",
    description:
      "Schema retrieval, SQL drafting, guard verification, execution time, and final answer are recorded step by step so nothing happens in a black box.",
  },
  {
    tag: "Self-healing SQL",
    title: "It fixes its own mistakes",
    description:
      "If a drafted query hits a column mismatch or syntax error, Munshi inspects the DuckDB error and repairs the SQL automatically before answering.",
  },
];

export function TrustSection() {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        gsap.from("[data-trust-card]", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: {
            trigger: "[data-trust-grid]",
            start: "top 92%",
            once: true,
            refreshPriority: 6,
          },
        });

      });
    },
    { scope: scopeRef },
  );

  const leftCards = TRUST_CARDS.slice(0, 2);
  const rightCards = TRUST_CARDS.slice(2, 4);

  return (
    <section
      id="trust"
      ref={scopeRef}
      className="bg-khadi-deep/40 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sindoor">
            Trust &amp; Guardrails
          </span>
          <h2 className="font-display mt-2.5 text-3xl font-semibold tracking-tight text-neel sm:text-4xl">
            Do taale, ek chaabi nahi.
          </h2>
          <p className="font-devanagari mt-2 text-xl text-sindoor">
            दो ताले, एक चाबी नहीं।
          </p>
          <p className="mt-3 text-base leading-7 text-ink-soft">
            Two locks, and no master key. Just like a traditional shop safe that
            requires both the owner&apos;s and the munshi&apos;s key, the AI never touches
            your raw customer records directly.
          </p>
        </div>

        {/* Taraazu centre stage + Tala with 4 trust cards arranged around it */}
        <div
          data-trust-grid
          className="mt-12 grid items-center gap-6 lg:grid-cols-12"
        >
          {/* Left 2 trust cards */}
          <div className="order-2 grid gap-5 sm:grid-cols-2 lg:order-1 lg:col-span-4 lg:grid-cols-1">
            {leftCards.map((card) => (
              <TrustCard key={card.title} card={card} />
            ))}
          </div>

          {/* Centre stage: Munshi ji holding the two brass keys */}
          <div className="order-1 flex flex-col items-center lg:order-2 lg:col-span-4">
            <div className="relative w-full rounded-t-[999px] rounded-b-3xl border border-zari/65 bg-[radial-gradient(ellipse_at_50%_35%,#FFF6E4_0%,#F3E4C6_60%,#EAD6AF_100%)] px-4 pt-20 shadow-[0_20px_48px_-20px_rgba(31,26,23,0.25)]">
              <div className="flex justify-center">
                <MunshiJi
                  pose="keys"
                  alt="Munshi ji holds up two brass keys"
                  say="Chaabi sirf aapke paas."
                  bubbleSide="left"
                  className="w-56 sm:w-64"
                />
              </div>
            </div>
            <p className="mt-4 max-w-xs text-center text-sm leading-6 text-ink-soft">
              <span className="font-display font-semibold text-neel">Two keys, both yours.</span> The AI can only read,
              never change, and never sees your customers&apos; personal details.
            </p>
          </div>

          {/* Right 2 trust cards */}
          <div className="order-3 grid gap-5 sm:grid-cols-2 lg:order-3 lg:col-span-4 lg:grid-cols-1">
            {rightCards.map((card) => (
              <TrustCard key={card.title} card={card} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustCard({ card }: { card: (typeof TRUST_CARDS)[number] }) {
  return (
    <article
      data-trust-card
      className="flex flex-col justify-between rounded-2xl border border-zari/55 bg-ivory p-6 shadow-2xs"
    >
      <div>
        <span className="inline-block rounded-full border border-zari/45 bg-khadi px-2.5 py-0.5 font-mono text-[11px] font-medium text-mor">
          {card.tag}
        </span>
        <h3 className="font-display mt-4 text-lg font-semibold text-neel">
          {card.title}
        </h3>
        <p className="mt-2.5 text-sm leading-6 text-ink-soft">
          {card.description}
        </p>
      </div>
      <div className="mt-5 h-0.5 w-10 rounded-full bg-haldi" aria-hidden="true" />
    </article>
  );
}
