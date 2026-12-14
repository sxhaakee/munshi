"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { DrawSVGPlugin, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { MunshiJi } from "./MunshiJi";

const STEPS = [
  {
    num: "①",
    title: "Upload your sheet",
    description:
      "Drop in your sales, inventory, or expense CSV or Excel workbook. Munshi indexes column shapes without exposing customer phone numbers, emails, Aadhaar, or PAN.",
  },
  {
    num: "②",
    title: "Ask in your words",
    description:
      "Type a question in plain English, Hindi, or Hinglish—just like you would ask your senior munshi across the desk.",
  },
  {
    num: "③",
    title: "See the proof",
    description:
      "Receive the exact figure, an instant chart, the inspectable read-only SQL query, and a verified safety seal.",
  },
];

export function HowItWorks() {
  const scopeRef = useRef<HTMLElement>(null);
  const pinTargetRef = useRef<HTMLDivElement>(null);
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [activeStep, setActiveStep] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Mobile / reduced-motion: simple vertical reveals, no scroll pinning
      mm.add("(max-width: 767px), (prefers-reduced-motion: reduce)", () => {
        gsap.from("[data-how-card]", {
          opacity: 0,
          y: 16,
          duration: 0.55,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: scopeRef.current,
            start: "top 85%",
            once: true,
          },
        });
      });

      // Desktop pinned ScrollTrigger sequence
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        void DrawSVGPlugin;
        void ScrollTrigger;

        gsap.set("[data-how-kolam-progress]", { drawSVG: "0%" });
        gsap.set("[data-stage-layer='0']", { opacity: 1, y: 0, scale: 1 });
        gsap.set("[data-stage-layer='1']", { opacity: 0, y: 24, scale: 0.97 });
        gsap.set("[data-stage-layer='2']", { opacity: 0, y: 24, scale: 0.97 });
        gsap.set("[data-csv-drop]", { y: -26, opacity: 0 });
        gsap.set("[data-proof-bar]", { scaleY: 0, transformOrigin: "bottom center" });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinTargetRef.current,
            start: "top 88px",
            end: "+=1400",
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            refreshPriority: 8,
            onUpdate: (self) => {
              const p = self.progress;
              const nextStep = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
              setActiveStep(nextStep);
            },
          },
        });

        // Kolam progress path draws continuously across all 3 steps
        tl.to(
          "[data-how-kolam-progress]",
          { drawSVG: "100%", duration: 3, ease: "none" },
          0,
        )
          // Step 1: CSV card drops into ledger
          .to(
            "[data-csv-drop]",
            { y: 0, opacity: 1, duration: 0.65, ease: "expo.out" },
            0.05,
          )
          // Transition Step 1 -> Step 2
          .to(
            "[data-stage-layer='0']",
            { opacity: 0, y: -20, scale: 0.97, duration: 0.45, ease: "power3.inOut" },
            0.95,
          )
          .to(
            "[data-stage-layer='1']",
            { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "expo.out" },
            1.1,
          )
          // Transition Step 2 -> Step 3
          .to(
            "[data-stage-layer='1']",
            { opacity: 0, y: -20, scale: 0.97, duration: 0.45, ease: "power3.inOut" },
            1.95,
          )
          .to(
            "[data-stage-layer='2']",
            { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "expo.out" },
            2.1,
          )
          .to(
            "[data-proof-bar]",
            { scaleY: 1, duration: 0.5, stagger: 0.06, ease: "expo.out" },
            2.25,
          );

        gsap.fromTo(
          "[data-how-photo-parallax]",
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: scopeRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );

        const rafId = window.requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
        return () => {
          window.cancelAnimationFrame(rafId);
        };
      });
    },
    { scope: scopeRef },
  );

  return (
    <section
      id="how-it-works"
      ref={scopeRef}
      className="py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:gap-8">
          <MunshiJi
            pose="pointing"
            alt="Munshi ji points at the three steps with his pen"
            say="Bas teen kadam!"
            from="left"
            className="w-36 shrink-0 sm:w-44"
          />
          <div className="max-w-2xl pb-2">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sindoor">
              How it works
            </span>
            <h2 className="font-display mt-2.5 text-3xl font-semibold tracking-tight text-neel sm:text-4xl">
              From spreadsheet to verified answer in three steps.
            </h2>
          </div>
        </div>

        {/* Desktop pinned container / Mobile stacked flow */}
        <div
          ref={pinTargetRef}
          className="mt-10 grid items-start gap-8 md:mt-12 md:grid-cols-12 md:gap-10"
        >
          {/* Left: Kolam progress rail + 3 step cards */}
          <div className="relative md:col-span-5">
            {/* Continuous kolam progress path (desktop) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 28 360"
              className="pointer-events-none absolute top-4 left-0 hidden h-[calc(100%-2rem)] w-7 md:block"
              fill="none"
            >
              <path
                d="M14 10 C22 40, 6 70, 14 100 C22 130, 6 160, 14 190 C22 220, 6 250, 14 280 C22 310, 6 335, 14 352"
                stroke="#C9A227"
                strokeOpacity="0.3"
                strokeWidth="1.6"
              />
              <path
                data-how-kolam-progress
                d="M14 10 C22 40, 6 70, 14 100 C22 130, 6 160, 14 190 C22 220, 6 250, 14 280 C22 310, 6 335, 14 352"
                stroke="#B3261E"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {[18, 178, 340].map((cy) => (
                <circle
                  key={cy}
                  cx="14"
                  cy={cy}
                  r="4"
                  fill="#F6EFE3"
                  stroke="#C9A227"
                  strokeWidth="1.6"
                />
              ))}
            </svg>

            <div className="space-y-4 md:pl-10">
              {STEPS.map((step, idx) => {
                const isActive = activeStep === idx;
                return (
                  <div
                    key={step.title}
                    data-how-card
                    className={`rounded-2xl border p-5 transition-colors ${
                      isActive
                        ? "border-zari bg-ivory shadow-sm"
                        : "border-zari/40 bg-ivory/65 md:opacity-75"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-display text-lg font-semibold text-sindoor">
                        {step.num}
                      </span>
                      <h3 className="font-display text-lg font-semibold text-neel">
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-ink-soft">
                      {step.description}
                    </p>

                    {/* Mobile-only inline visual per step */}
                    <div className="mt-4 md:hidden">
                      {idx === 0 && <StepOneVisual />}
                      {idx === 1 && <StepTwoVisual lang={lang} setLang={setLang} />}
                      {idx === 2 && <StepThreeVisual />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Pinned layered SVG/React composition (desktop) */}
          <div className="hidden md:col-span-7 md:block">
            <div className="ledger-ruled-paper relative min-h-[430px] overflow-hidden rounded-2xl border border-zari/65 p-8 shadow-[0_18px_40px_-18px_rgba(31,26,23,0.22)]">
              {/* Soft open-ledger marigold editorial background + khadi scrim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                <div
                  data-how-photo-parallax
                  className="relative -top-[10%] h-[120%] w-full will-change-transform"
                >
                  <Image
                    src="/landing/ledger-open-marigold.webp"
                    alt=""
                    fill
                    sizes="(min-width: 768px) 58vw, 100vw"
                    quality={75}
                    loading="lazy"
                    placeholder="empty"
                    className="object-cover object-center opacity-25"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-khadi/78 via-khadi/68 to-khadi-deep/80" />
              </div>

              {/* Red vertical ledger margin */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-8 w-px bg-sindoor/45"
              />

              <div className="relative z-10 pl-6">
                <div className="mb-6 flex items-center justify-between border-b border-zari/40 pb-3">
                  <span className="font-mono text-xs font-medium uppercase tracking-widest text-neel">
                    Munshi Ledger Pipeline · Step {activeStep + 1} of 3
                  </span>
                  <span className="rounded-full border border-mor/30 bg-mor/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-mor">
                    {activeStep === 0
                      ? "SCHEMA INDEXED"
                      : activeStep === 1
                        ? "NATURAL LANGUAGE"
                        : "VERIFIED PROOF"}
                  </span>
                </div>

                {/* Layered animated visual composition */}
                <div className="relative h-[320px]">
                  <div
                    data-stage-layer="0"
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <StepOneVisual />
                  </div>
                  <div
                    data-stage-layer="1"
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <StepTwoVisual lang={lang} setLang={setLang} />
                  </div>
                  <div
                    data-stage-layer="2"
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <StepThreeVisual />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StepOneVisual() {
  return (
    <div className="w-full max-w-md space-y-4">
      <div
        data-csv-drop
        className="flex items-center justify-between rounded-xl border border-zari/70 bg-ivory px-4 py-3 shadow-sm"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-mor/10 font-mono text-xs font-semibold text-mor">
            .XLSX
          </span>
          <div>
            <p className="font-mono text-xs font-semibold text-ink">
              diwali_sales_2025.xlsx
            </p>
            <p className="text-[11px] text-ink-soft">
              42,810 rows · 9 columns detected
            </p>
          </div>
        </div>
        <span className="rounded-full bg-mor/15 px-2.5 py-0.5 text-[11px] font-medium text-mor">
          Indexed
        </span>
      </div>

      <div className="rounded-xl border border-zari/45 bg-khadi/80 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-neel">
          Automatic PII Redaction
        </p>
        <div className="mt-2.5 grid grid-cols-2 gap-2 font-mono text-[11px]">
          <div className="rounded-lg border border-mor/25 bg-ivory px-2.5 py-1.5 text-ink">
            city <span className="text-mor">✓ safe</span>
          </div>
          <div className="rounded-lg border border-mor/25 bg-ivory px-2.5 py-1.5 text-ink">
            net_amount <span className="text-mor">✓ safe</span>
          </div>
          <div className="rounded-lg border border-sindoor/30 bg-sindoor/10 px-2.5 py-1.5 text-sindoor">
            customer_phone <span className="font-semibold">masked</span>
          </div>
          <div className="rounded-lg border border-sindoor/30 bg-sindoor/10 px-2.5 py-1.5 text-sindoor">
            pan_number <span className="font-semibold">masked</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepTwoVisual({
  lang,
  setLang,
}: {
  lang: "en" | "hi";
  setLang: (next: "en" | "hi") => void;
}) {
  return (
    <div className="w-full max-w-md space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-ink-soft">
          Language toggle
        </span>
        <div
          role="group"
          aria-label="Preview question language"
          className="inline-flex rounded-lg border border-zari/60 bg-ivory p-0.5 text-xs"
        >
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              lang === "en" ? "bg-sindoor text-khadi" : "text-ink-soft hover:text-ink"
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang("hi")}
            className={`font-devanagari rounded-md px-2.5 py-1 font-medium transition-colors ${
              lang === "hi" ? "bg-sindoor text-khadi" : "text-ink-soft hover:text-ink"
            }`}
          >
            हिन्दी
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-zari/60 bg-ivory p-5 shadow-xs">
        <div className="flex justify-end">
          <div className="rounded-xl rounded-br-xs bg-sindoor px-4 py-2.5 text-sm font-medium text-khadi">
            {lang === "en" ? (
              "Which city had the highest Diwali sales?"
            ) : (
              <span className="font-devanagari text-base">
                इस दिवाली किस शहर में सबसे ज़्यादा बिक्री हुई?
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 space-y-2 border-t border-zari/30 pt-3 text-xs text-ink-soft">
          <div className="flex items-center justify-between">
            <span>Matching schema columns</span>
            <span className="font-mono text-mor">sales.city, sales.net_amount</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Query mode</span>
            <span className="font-mono text-neel">DuckDB read_only=True</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepThreeVisual() {
  return (
    <div className="w-full max-w-md space-y-3 rounded-2xl border border-zari/65 bg-ivory p-4 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-neel">
          Mangaluru led with ₹3.2 lakh (+18% YoY)
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-mor/40 bg-mor/10 px-2.5 py-0.5 text-[11px] font-medium text-mor">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M20 6L9 17l-5-5" />
          </svg>
          Safety check passed
        </span>
      </div>

      <svg viewBox="0 0 280 88" className="h-22 w-full" aria-hidden="true">
        <line x1="12" y1="72" x2="268" y2="72" stroke="#C9A227" strokeWidth="1" />
        {[
          { label: "Mlr", h: 58, x: 26 },
          { label: "Blr", h: 48, x: 86 },
          { label: "Mys", h: 34, x: 146 },
          { label: "Udp", h: 24, x: 206 },
        ].map((bar, idx) => (
          <g key={bar.label}>
            <rect
              data-proof-bar
              x={bar.x}
              y={72 - bar.h}
              width="38"
              height={bar.h}
              rx="4"
              fill="#0F6E6E"
              fillOpacity={1 - idx * 0.16}
            />
            <text
              x={bar.x + 19}
              y="84"
              textAnchor="middle"
              className="fill-ink-soft font-mono text-[9px]"
            >
              {bar.label}
            </text>
          </g>
        ))}
      </svg>

      <div className="rounded-lg border border-zari/35 bg-khadi px-3 py-2 font-mono text-[11px] text-ink">
        SELECT city, SUM(net_amount) AS total FROM sales GROUP BY 1 ORDER BY 2 DESC LIMIT 10;
      </div>
    </div>
  );
}
