"use client";

import { useRef } from "react";
import { DrawSVGPlugin, gsap, useGSAP } from "@/lib/gsap";

const LEDGER_ROWS = [
  { city: "Mangaluru", amount: "₹3.2L", targetVal: 3.2, barHeight: 92, x: 38 },
  { city: "Bengaluru", amount: "₹2.8L", targetVal: 2.8, barHeight: 78, x: 100 },
  { city: "Mysuru", amount: "₹1.9L", targetVal: 1.9, barHeight: 54, x: 162 },
  { city: "Udupi", amount: "₹1.4L", targetVal: 1.4, barHeight: 40, x: 224 },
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
          duration: 0.45,
          ease: "power2.out",
        });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void DrawSVGPlugin;

        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

        // Initial positions set synchronously before paint so static HTML stays complete
        gsap.set("[data-bahi-book]", { y: 42, opacity: 0, xPercent: -14 });
        gsap.set("[data-bahi-cover]", { rotateY: 0, transformOrigin: "left center" });
        gsap.set("[data-bahi-string]", { opacity: 1, scale: 1 });
        gsap.set("[data-ink-stroke]", { drawSVG: "0%" });
        gsap.set("[data-row-label]", { opacity: 0, y: 4 });
        gsap.set("[data-bar-col]", { scaleY: 0, transformOrigin: "bottom center" });
        gsap.set("[data-bar-val]", { opacity: 0, y: 8 });
        gsap.set("[data-chat-q]", { opacity: 0, y: 12, scale: 0.96 });
        gsap.set("[data-chat-a]", { opacity: 0, y: 10, scale: 0.96 });

        // Reset counter text to ₹0.0L before counting up
        valRefs.current.forEach((node) => {
          if (node) {
            node.textContent = "₹0.0L";
          }
        });

        // 1. Red cloth ledger slides up and settles (0.8s, expo.out)
        tl.to("[data-bahi-book]", {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "expo.out",
        })
          // 2. Gold cotton string unties, cover swings open in 3D
          .to(
            "[data-bahi-string-knot]",
            {
              drawSVG: "0%",
              duration: 0.45,
              ease: "power3.inOut",
            },
            "-=0.15",
          )
          .to(
            "[data-bahi-string]",
            {
              opacity: 0,
              x: -14,
              duration: 0.35,
              ease: "power2.in",
            },
            "-=0.2",
          )
          .to(
            "[data-bahi-cover]",
            {
              rotateY: -108,
              duration: 0.95,
              ease: "power3.inOut",
            },
            "-=0.15",
          )
          .to(
            "[data-bahi-book]",
            {
              xPercent: 0,
              duration: 0.95,
              ease: "power3.inOut",
            },
            "<",
          )
          // 3. Handwritten ink rows & "शुभ लाभ" flourish draw in
          .to(
            "[data-ink-stroke]",
            {
              drawSVG: "100%",
              duration: 0.75,
              stagger: 0.08,
              ease: "ink",
            },
            "-=0.35",
          )
          .to(
            "[data-row-label]",
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.06,
              ease: "expo.out",
            },
            "-=0.55",
          )
          // 4. ₹ amounts lift off into 4 mor-teal bars that grow from baseline with count-up
          .to(
            "[data-row-amount]",
            {
              y: -8,
              opacity: 0.5,
              duration: 0.4,
              stagger: 0.05,
              ease: "power2.out",
            },
            "+=0.1",
          )
          .to("[data-row-amount]", {
            y: 0,
            opacity: 1,
            duration: 0.35,
            stagger: 0.05,
          })
          .to(
            "[data-bar-col]",
            {
              scaleY: 1,
              duration: 0.7,
              stagger: 0.08,
              ease: "expo.out",
            },
            "<",
          )
          .to(
            "[data-bar-val]",
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.08,
            },
            "<0.1",
          );

        // Count up ₹ numbers alongside bar growth
        LEDGER_ROWS.forEach((row, idx) => {
          const counter = { val: 0 };
          tl.to(
            counter,
            {
              val: row.targetVal,
              duration: 0.7,
              ease: "expo.out",
              onUpdate: () => {
                const el = valRefs.current[idx];
                if (el) {
                  el.textContent = `₹${counter.val.toFixed(1)}L`;
                }
              },
            },
            "<0.05",
          );
        });

        // 5. Chat question & reply pills arrive
        tl.to(
          "[data-chat-q]",
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.55,
            ease: "expo.out",
          },
          "-=0.1",
        ).to(
          "[data-chat-a]",
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.55,
            ease: "expo.out",
          },
          "+=0.25",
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
        className="relative py-2 pl-[20%] sm:pl-[24%]"
        style={{ perspective: "1200px" }}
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
          <div className="ledger-ruled-paper relative rounded-r-2xl rounded-l-md pl-7 pr-4 pt-5 pb-5 sm:pl-9 sm:pr-6 sm:pt-6">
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
            <div className="flex items-center justify-between border-b border-sindoor/25 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="font-devanagari text-lg font-normal text-sindoor sm:text-xl">
                  शुभ लाभ
                </span>
                <span className="text-[11px] font-medium uppercase tracking-widest text-ink-soft">
                  Diwali Ledger · FY25
                </span>
              </div>
              <span className="rounded-full border border-zari/50 bg-khadi px-2 py-0.5 font-mono text-[10px] text-neel">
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
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-medium uppercase tracking-wider text-ink-soft">
                <span>Sales by city (INR)</span>
                <span className="font-mono text-mor">DuckDB · SQL</span>
              </div>
              <svg
                viewBox="0 0 280 124"
                className="h-28 w-full sm:h-32"
                role="img"
                aria-label="Bar chart showing Diwali sales: Mangaluru 3.2 lakh, Bengaluru 2.8 lakh, Mysuru 1.9 lakh, Udupi 1.4 lakh"
              >
                {/* Chart baseline */}
                <line
                  data-ink-stroke
                  x1="18"
                  y1="102"
                  x2="268"
                  y2="102"
                  stroke="#C9A227"
                  strokeWidth="1.2"
                />
                {/* Subtle guide lines */}
                <line
                  x1="18"
                  y1="56"
                  x2="268"
                  y2="56"
                  stroke="#23395B"
                  strokeOpacity="0.1"
                  strokeDasharray="3 3"
                />
                {LEDGER_ROWS.map((row, idx) => {
                  const yTop = 102 - row.barHeight;
                  return (
                    <g key={row.city}>
                      <text
                        ref={(el) => {
                          valRefs.current[idx] = el;
                        }}
                        data-bar-val
                        x={row.x + 17}
                        y={yTop - 5}
                        textAnchor="middle"
                        className="fill-mor font-mono text-[9.5px] font-semibold"
                      >
                        {row.amount}
                      </text>
                      <rect
                        data-bar-col
                        x={row.x}
                        y={yTop}
                        width="34"
                        height={row.barHeight}
                        rx="5"
                        fill={idx === 0 ? "#0F6E6E" : "#0F6E6E"}
                        fillOpacity={idx === 0 ? 1 : 0.78 - idx * 0.1}
                      />
                      <text
                        x={row.x + 17}
                        y="116"
                        textAnchor="middle"
                        className="fill-ink-soft text-[9.5px] font-medium"
                      >
                        {row.city.slice(0, 6)}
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
              transform: "rotateY(-108deg)",
              transformStyle: "preserve-3d",
            }}
          >
            {/* Front face (visible when closed at start of animation) */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-between rounded-r-2xl rounded-l-md p-6"
              style={{ backfaceVisibility: "hidden" }}
            >
              {/* Stitched zari inner frame */}
              <div className="flex h-full w-full flex-col items-center justify-between rounded-xl border border-dashed border-zari/75 p-5">
                <div className="flex w-full items-center justify-between">
                  <span className="h-2.5 w-2.5 rounded-full bg-zari/80" />
                  <span className="font-mono text-[10px] tracking-widest text-khadi/80">
                    BAHI-KHATA · EST. 2025
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full bg-zari/80" />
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
