"use client";

import { useRef } from "react";
import { DrawSVGPlugin, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

const LEDGER_ROWS = [
  { city: "Mangaluru", amount: "₹3.2L", targetVal: 3.2, barHeight: 84, x: 34 },
  { city: "Bengaluru", amount: "₹2.8L", targetVal: 2.8, barHeight: 72, x: 106 },
  { city: "Mysuru", amount: "₹1.9L", targetVal: 1.9, barHeight: 50, x: 178 },
  { city: "Udupi", amount: "₹1.4L", targetVal: 1.4, barHeight: 36, x: 250 },
];

export function BahiKhataScene() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const valRefs = useRef<Array<SVGTextElement | null>>([]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from("[data-bahi-stage]", {
          opacity: 0,
          duration: 0.35,
          ease: "power2.out",
        });
      });

      const playLedgerSequence = (isMobile: boolean) => {
        void DrawSVGPlugin;
        void ScrollTrigger;

        const tl = gsap.timeline({
          defaults: { ease: "expo.out" },
          ...(isMobile
            ? {
                scrollTrigger: {
                  trigger: scopeRef.current,
                  start: "top 92%",
                  once: true,
                },
              }
            : {}),
        });

        // Set closed-ledger starting transforms inside useGSAP so static HTML stays in final open state
        gsap.set("[data-bahi-cover]", { rotateY: 0, transformOrigin: "left center" });
        gsap.set("[data-bahi-string]", { opacity: 1, x: 0 });
        gsap.set("[data-ink-stroke]", { drawSVG: "0%" });
        gsap.set("[data-bar-col]", { scaleY: 0, transformOrigin: "bottom center" });

        // 1. Red cloth ledger slides up and settles
        tl.fromTo(
          "[data-bahi-book]",
          isMobile
            ? { y: 20, xPercent: -10 }
            : { y: 36, opacity: 0, xPercent: -12 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "expo.out",
          },
        )
          // 2. Gold cotton string unties, cover swings open in 3D inside its own gutter
          .fromTo(
            "[data-bahi-string-knot]",
            { drawSVG: "100%" },
            {
              drawSVG: "0%",
              duration: 0.4,
              ease: "power3.inOut",
            },
            "-=0.15",
          )
          .to(
            "[data-bahi-string]",
            {
              opacity: 0,
              x: -10,
              duration: 0.3,
              ease: "power2.in",
            },
            "-=0.18",
          )
          .to(
            "[data-bahi-cover]",
            {
              rotateY: -102,
              duration: 0.85,
              ease: "power3.inOut",
            },
            "-=0.12",
          )
          .to(
            "[data-bahi-book]",
            {
              xPercent: 0,
              duration: 0.85,
              ease: "power3.inOut",
            },
            "<",
          )
          // 3. Handwritten ink rows & chart baseline draw in
          .to(
            "[data-ink-stroke]",
            {
              drawSVG: "100%",
              duration: 0.65,
              stagger: 0.06,
              ease: "ink",
            },
            "-=0.35",
          )
          .from(
            "[data-row-label]",
            {
              opacity: 0,
              y: 4,
              duration: 0.4,
              stagger: 0.05,
              ease: "expo.out",
            },
            "-=0.45",
          )
          // 4. ₹ amounts lift off into 4 mor-teal bars that grow from baseline with count-up
          .to(
            "[data-row-amount]",
            {
              y: -6,
              opacity: 0.55,
              duration: 0.3,
              stagger: 0.04,
              ease: "power2.out",
            },
            "+=0.08",
          )
          .to("[data-row-amount]", {
            y: 0,
            opacity: 1,
            duration: 0.3,
            stagger: 0.04,
          })
          .to(
            "[data-bar-col]",
            {
              scaleY: 1,
              duration: 0.65,
              stagger: 0.07,
              ease: "expo.out",
            },
            "<",
          )
          .from(
            "[data-bar-val]",
            {
              opacity: 0,
              y: 6,
              duration: 0.4,
              stagger: 0.07,
            },
            "<0.08",
          );

        // Count up ₹ numbers alongside bar growth
        LEDGER_ROWS.forEach((row, idx) => {
          const counter = { val: 0 };
          tl.to(
            counter,
            {
              val: row.targetVal,
              duration: 0.65,
              ease: "expo.out",
              onStart: () => {
                const el = valRefs.current[idx];
                if (el) {
                  el.textContent = "₹0.0L";
                }
              },
              onUpdate: () => {
                const el = valRefs.current[idx];
                if (el) {
                  el.textContent = `₹${counter.val.toFixed(1)}L`;
                }
              },
            },
            "<0.04",
          );
        });

        // 5. Chat question & reply pills arrive
        tl.from(
          "[data-chat-q]",
          {
            opacity: 0,
            y: 10,
            scale: 0.96,
            duration: 0.45,
            ease: "expo.out",
          },
          "-=0.1",
        ).from(
          "[data-chat-a]",
          {
            opacity: 0,
            y: 8,
            scale: 0.96,
            duration: 0.45,
            ease: "expo.out",
          },
          "+=0.2",
        );

        // Idle micro-motion after reveal completes: bars breathe ±2%
        tl.to("[data-bar-col]", {
          scaleY: 0.98,
          transformOrigin: "bottom center",
          duration: 2.2,
          stagger: { each: 0.25, from: "start" },
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      };

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        playLedgerSequence(false);
      });

      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        playLedgerSequence(true);
      });
    },
    { scope: scopeRef },
  );

  return (
    <div
      ref={scopeRef}
      className="relative mx-auto w-full max-w-[460px] lg:max-w-[500px]"
    >
      {/* Subtle khadi shadow plate behind the ledger */}
      <div
        aria-hidden="true"
        className="absolute -inset-3 rounded-3xl bg-khadi-deep/70 blur-xl"
      />

      <div
        data-bahi-stage
        className="relative py-1.5 pl-[18%] sm:py-2 sm:pl-[20%]"
        style={{ perspective: "1600px" }}
      >
        {/* Main book wrapper */}
        <div
          data-bahi-book
          className="relative rounded-r-2xl rounded-l-md border border-zari/60 bg-ivory shadow-[0_22px_48px_-16px_rgba(31,26,23,0.28)]"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Red cloth spine strip */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-3.5 rounded-l-md bg-sindoor border-r border-zari/60"
          />

          {/* Open ruled khadi ledger page (static final state) */}
          <div className="ledger-ruled-paper relative rounded-r-2xl rounded-l-md pl-6 pr-3 pt-4 pb-4 sm:pl-9 sm:pr-6 sm:pt-6 sm:pb-5">
            {/* Vertical sindoor ledger margin line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-5 w-px bg-sindoor/55 sm:left-7"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-6 w-px bg-sindoor/25 sm:left-8"
            />

            {/* Page header: शुभ लाभ */}
            <div className="flex items-center justify-between gap-2 border-b border-sindoor/25 pb-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="font-devanagari shrink-0 whitespace-nowrap text-base font-normal text-sindoor sm:text-lg">
                  शुभ लाभ
                </span>
                <span className="truncate text-[10px] font-medium uppercase tracking-wider text-ink-soft sm:text-[11px]">
                  Diwali Ledger · FY25
                </span>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-full border border-zari/50 bg-khadi px-2 py-0.5 font-mono text-[9.5px] text-neel sm:text-[10px]">
                READ-ONLY
              </span>
            </div>

            {/* 4 handwritten ledger rows */}
            <div className="mt-3 space-y-1.5">
              {LEDGER_ROWS.map((row) => (
                <div
                  key={row.city}
                  className="flex items-center justify-between border-b border-neel/10 py-1 text-xs sm:text-sm"
                >
                  <div className="flex items-center gap-2">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        data-ink-stroke
                        d="M2.5 8.5 Q6 5 9.5 8 T14 6"
                        stroke="#23395B"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span
                      data-row-label
                      className="font-display text-[13px] font-medium text-ink sm:text-sm"
                    >
                      {row.city}
                    </span>
                  </div>
                  <span
                    data-row-amount
                    data-row-label
                    className="font-mono text-xs font-medium text-ink-soft sm:text-[13px]"
                  >
                    {row.amount}
                  </span>
                </div>
              ))}
            </div>

            {/* Live Mor-Teal Bar Chart inside the ledger */}
            <div className="mt-4 rounded-xl border border-zari/40 bg-ivory/90 p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-wider text-ink-soft">
                <span className="truncate">Sales by city (INR)</span>
                <span className="shrink-0 whitespace-nowrap font-mono text-mor">DuckDB · SQL</span>
              </div>
              <svg
                viewBox="0 0 320 128"
                className="h-28 w-full sm:h-32"
                role="img"
                aria-label="Bar chart showing Diwali sales: Mangaluru 3.2 lakh, Bengaluru 2.8 lakh, Mysuru 1.9 lakh, Udupi 1.4 lakh"
              >
                {/* Chart baseline */}
                <line
                  data-ink-stroke
                  x1="14"
                  y1="104"
                  x2="306"
                  y2="104"
                  stroke="#C9A227"
                  strokeWidth="1.2"
                />
                {/* Subtle guide lines */}
                <line
                  x1="14"
                  y1="58"
                  x2="306"
                  y2="58"
                  stroke="#23395B"
                  strokeOpacity="0.1"
                  strokeDasharray="3 3"
                />
                {LEDGER_ROWS.map((row, idx) => {
                  const yTop = 104 - row.barHeight;
                  const center = row.x + 18;
                  return (
                    <g key={row.city}>
                      <text
                        ref={(el) => {
                          valRefs.current[idx] = el;
                        }}
                        data-bar-val
                        x={center}
                        y={yTop - 6}
                        textAnchor="middle"
                        className="fill-mor font-mono text-[9.5px] font-semibold"
                      >
                        {row.amount}
                      </text>
                      <rect
                        data-bar-col
                        x={row.x}
                        y={yTop}
                        width="36"
                        height={row.barHeight}
                        rx="5"
                        fill="#0F6E6E"
                        fillOpacity={idx === 0 ? 1 : 0.78 - idx * 0.1}
                      />
                      <text
                        x={center}
                        y="119"
                        textAnchor="middle"
                        className="fill-ink-soft font-mono text-[8.5px] font-medium"
                      >
                        {row.city}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Chat question & answer pills */}
            <div className="mt-3.5 space-y-2">
              <div data-chat-q className="flex justify-end">
                <div className="rounded-xl rounded-br-xs bg-sindoor px-3 py-1.5 text-[11px] font-medium text-khadi shadow-xs sm:text-xs">
                  Which city sold the most this Diwali?
                </div>
              </div>
              <div data-chat-a className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-xl rounded-bl-xs border border-mor/30 bg-mor/10 px-3 py-1.5 text-[11px] font-medium text-ink sm:text-xs">
                  <span className="h-2 w-2 rounded-full bg-mor" />
                  <span>
                    <strong className="font-semibold text-neel">Mangaluru</strong>, ₹3.2 lakh.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 3D hinged Bahi-Khata red cloth front cover (open by default in static HTML) */}
          <div
            data-bahi-cover
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-r-2xl rounded-l-md border border-zari/70 bg-sindoor shadow-xl"
            style={{
              transformOrigin: "left center",
              transform: "rotateY(-102deg)",
              transformStyle: "preserve-3d",
            }}
          >
            {/* Front face (visible when closed at start of animation) */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-between rounded-r-2xl rounded-l-md p-4 sm:p-6"
              style={{ backfaceVisibility: "hidden" }}
            >
              {/* Stitched zari inner frame */}
              <div className="flex h-full w-full flex-col items-center justify-between rounded-xl border border-dashed border-zari/75 p-3.5 sm:p-5">
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-zari/80 sm:h-2.5 sm:w-2.5" />
                  <span className="whitespace-nowrap font-mono text-[9px] tracking-widest text-khadi/80 sm:text-[10px]">
                    BAHI-KHATA · EST. 2025
                  </span>
                  <span className="h-2 w-2 shrink-0 rounded-full bg-zari/80 sm:h-2.5 sm:w-2.5" />
                </div>

                <div className="text-center">
                  <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-zari/70 bg-sindoor-deep/70">
                    <span className="font-devanagari text-2xl text-haldi">
                      मुंशी
                    </span>
                  </div>
                  <p className="font-devanagari text-xl text-khadi">
                    शुभ लाभ
                  </p>
                  <p className="mt-1 font-display text-sm text-khadi/85">
                    Munshi Ledger
                  </p>
                </div>

                <div className="flex w-full items-center justify-between">
                  <span className="h-2.5 w-2.5 rounded-full bg-zari/80" />
                  <span className="h-px flex-1 mx-3 bg-zari/45" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zari/80" />
                </div>
              </div>

              {/* Gold cotton tie string */}
              <svg
                data-bahi-string
                viewBox="0 0 120 56"
                className="absolute top-1/2 -left-4 h-14 w-28 -translate-y-1/2 opacity-0"
                fill="none"
              >
                <path
                  data-bahi-string-knot
                  d="M12 28 C28 14, 48 14, 58 28 C48 42, 28 42, 12 28 M58 28 L108 28 M58 28 C72 16, 82 14, 86 20 M58 28 C72 40, 82 42, 86 36"
                  stroke="#E3A018"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Inside cover lining (visible once opened to -164deg) */}
            <div
              className="absolute inset-0 rounded-r-2xl rounded-l-md border border-zari/50 bg-[#9C211A] p-4"
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
            >
              <div className="h-full w-full rounded-lg border border-zari/45 bg-sindoor-deep/40" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
