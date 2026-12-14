"use client";

import { useRef } from "react";
import { Taraazu } from "@/components/bharat";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { Padlock } from "./Padlock";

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
  const scaleStageRef = useRef<HTMLDivElement>(null);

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

        // Scroll-scrubbed Taraazu: pans 'Speed' and 'Safety' swing and settle level
        if (scaleStageRef.current) {
          const beam = "[data-taraazu-beam]";
          const leftPan = "[data-taraazu-pan-left]";
          const rightPan = "[data-taraazu-pan-right]";

          const scaleTl = gsap.timeline({
            scrollTrigger: {
              trigger: scaleStageRef.current,
              start: "top 88%",
              end: "center 46%",
              scrub: 0.45,
              invalidateOnRefresh: true,
              refreshPriority: 6,
            },
          });

          gsap.set(beam, { svgOrigin: "130 56" });

          scaleTl
            .fromTo(
              beam,
              { rotation: -11, svgOrigin: "130 56" },
              { rotation: 8, svgOrigin: "130 56", duration: 1, ease: "sine.inOut" },
              0,
            )
            .fromTo(leftPan, { y: 14 }, { y: -10, duration: 1, ease: "sine.inOut" }, 0)
            .fromTo(rightPan, { y: -14 }, { y: 10, duration: 1, ease: "sine.inOut" }, 0)
            .to(beam, { rotation: -4, duration: 0.9, ease: "sine.inOut" }, 1)
            .to(leftPan, { y: 5, duration: 0.9, ease: "sine.inOut" }, 1)
            .to(rightPan, { y: -5, duration: 0.9, ease: "sine.inOut" }, 1)
            .to(beam, { rotation: 1.5, duration: 0.7, ease: "sine.inOut" }, 1.9)
            .to(leftPan, { y: -2, duration: 0.7, ease: "sine.inOut" }, 1.9)
            .to(rightPan, { y: 2, duration: 0.7, ease: "sine.inOut" }, 1.9)
            .to(beam, { rotation: 0, duration: 0.6, ease: "power2.out" }, 2.6)
            .to([leftPan, rightPan], { y: 0, duration: 0.6, ease: "power2.out" }, 2.6);
        }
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
      className="bg-khadi-deep/55 py-16 sm:py-24"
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

          {/* Centre stage: Taraazu balance scale & Aligarh brass Tala */}
          <div
            ref={scaleStageRef}
            className="order-1 flex flex-col items-center rounded-3xl border border-zari/65 bg-ivory/90 px-4 pt-6 pb-5 text-center shadow-[0_20px_48px_-20px_rgba(31,26,23,0.2)] lg:order-2 lg:col-span-4"
          >
            <span className="rounded-full border border-zari/50 bg-khadi px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-neel">
              Balanced by design
            </span>
            <Taraazu
              leftLabel="Speed"
              rightLabel="Safety"
              className="mt-2 w-64 sm:w-72"
            />
            <div className="-mt-2 flex items-center justify-center gap-3 border-t border-zari/35 pt-3">
              <Padlock size="sm" className="shrink-0" />
              <div className="text-left">
                <p className="font-display text-sm font-semibold text-neel">
                  Aligarh Brass Tala
                </p>
                <p className="mt-0.5 text-xs leading-5 text-ink-soft">
                  Speed without sacrificing a single guardrail.
                </p>
              </div>
            </div>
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
