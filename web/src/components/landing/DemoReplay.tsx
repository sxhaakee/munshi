"use client";

import { useId, useRef } from "react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

const DEMO_STEPS = [
  { label: "Finding the right tables", ms: "38 ms" },
  { label: "Writing SQL", ms: "284 ms" },
  { label: "Safety check", ms: "4 ms" },
  { label: "Running query", ms: "16 ms" },
  { label: "Drawing chart", ms: "2 ms" },
  { label: "Writing answer", ms: "198 ms" },
];

const DEMO_BARS = [
  { month: "Jan", value: "₹48k", height: 34 },
  { month: "Feb", value: "₹52k", height: 38 },
  { month: "Mar", value: "₹94k", height: 76 },
  { month: "Apr", value: "₹41k", height: 30 },
];

export function DemoReplay() {
  const scopeRef = useRef<HTMLElement>(null);
  const uid = useId().replace(/:/g, "");
  const jutePatternId = `${uid}-jute-weave`;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from("[data-demo-window]", {
          opacity: 0,
          duration: 0.45,
          ease: "power2.out",
        });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: scopeRef.current,
            start: "top 75%",
            once: true,
            refreshPriority: 4,
          },
        });

        tl.fromTo(
          "[data-demo-q]",
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" },
        )
          .fromTo(
            "[data-demo-step]",
            { opacity: 0, x: -8 },
            { opacity: 1, x: 0, duration: 0.35, stagger: 0.16, ease: "expo.out" },
            "+=0.15",
          )
          .fromTo(
            "[data-demo-answer]",
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.5, ease: "expo.out" },
            "+=0.1",
          )
          // SVG-safe: grow each bar's real height from the baseline (no CSS transform origin on SVG)
          .fromTo(
            "[data-demo-bar]",
            { attr: { height: 0, y: 82 } },
            {
              attr: {
                height: (_i: number, el: SVGRectElement) => Number(el.dataset.h),
                y: (_i: number, el: SVGRectElement) => 82 - Number(el.dataset.h),
              },
              duration: 0.6,
              stagger: 0.08,
              ease: "expo.out",
            },
            "-=0.25",
          )
          .fromTo(
            "[data-demo-sql]",
            { opacity: 0 },
            { opacity: 1, duration: 0.4, ease: "power2.out" },
            "-=0.2",
          );
      });
    },
    { scope: scopeRef },
  );

  return (
    <section
      ref={scopeRef}
      className="py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">
            Inside the workspace
          </span>
          <h2 data-motion="heading" className="font-display mt-2.5 text-3xl font-semibold tracking-tight text-neel sm:text-4xl">
            Every answer shows its working.
          </h2>
          <p data-motion="rise" data-motion-delay="0.15" className="mt-3 text-base text-ink-soft">
            A live replay of how Munshi traces each step, charts your sheet, and
            exposes the read-only SQL underneath.
          </p>
        </div>

        {/* Brass bezel framing a woven jute-mat textured card */}
        <div className="relative mx-auto mt-10 max-w-4xl rounded-[1.6rem] bg-gradient-to-br from-[#F8E5A2] via-[#CC9B31] to-[#7C5610] p-1.5 shadow-[0_24px_54px_-18px_rgba(31,26,23,0.34),inset_0_1px_0_rgba(255,248,224,0.85)] sm:p-2">
          {/* Forged brass corner pins */}
          <span aria-hidden="true" className="absolute top-3 left-3 z-20 h-2 w-2 rounded-full border border-[#5D3E07]/70 bg-[#FFF2BA] shadow-2xs" />
          <span aria-hidden="true" className="absolute top-3 right-3 z-20 h-2 w-2 rounded-full border border-[#5D3E07]/70 bg-[#FFF2BA] shadow-2xs" />
          <span aria-hidden="true" className="absolute bottom-3 left-3 z-20 h-2 w-2 rounded-full border border-[#5D3E07]/70 bg-[#FFF2BA] shadow-2xs" />
          <span aria-hidden="true" className="absolute right-3 bottom-3 z-20 h-2 w-2 rounded-full border border-[#5D3E07]/70 bg-[#FFF2BA] shadow-2xs" />

          {/* Woven natural jute mat (chatai) card */}
          <div className="relative overflow-hidden rounded-[1.25rem] border border-[#6E4909]/45 bg-[#D8C094] p-2 shadow-[inset_0_2px_10px_rgba(61,40,12,0.22)] sm:p-5 md:p-6">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern
                  id={jutePatternId}
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="24" height="24" fill="#D8C094" />
                  <path
                    d="M0 4 H24 M0 12 H24 M0 20 H24"
                    stroke="#C1A471"
                    strokeWidth="2.5"
                    strokeOpacity="0.65"
                  />
                  <path
                    d="M0 8 H24 M0 16 H24 M0 24 H24"
                    stroke="#E7D6B4"
                    strokeWidth="1.2"
                    strokeOpacity="0.55"
                  />
                  <path
                    d="M4 0 V24 M12 0 V24 M20 0 V24"
                    stroke="#BA9B66"
                    strokeWidth="2"
                    strokeOpacity="0.48"
                    strokeDasharray="4 4"
                  />
                  <path
                    d="M8 0 V24 M16 0 V24 M24 0 V24"
                    stroke="#ECDFC3"
                    strokeWidth="1"
                    strokeOpacity="0.45"
                    strokeDasharray="4 4"
                    strokeDashoffset="4"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill={`url(#${jutePatternId})`} />
            </svg>

            {/* Stitched cotton piping inset */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 rounded-[1rem] border border-dashed border-[#8E6518]/45"
            />

            <div
              data-demo-window
              aria-label="Non-interactive product preview of a Munshi chat response"
              className="ledger-card relative z-10 overflow-hidden"
            >
          {/* Window chrome */}
          <div className="flex items-center justify-between border-b border-zari/40 bg-khadi-deep/65 px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-sindoor/75" />
              <span className="h-2.5 w-2.5 rounded-full bg-haldi/85" />
              <span className="h-2.5 w-2.5 rounded-full bg-mor/80" />
            </div>
            <span className="whitespace-nowrap font-mono text-[11px] text-ink-soft">
              munshi.in/app · Retail Demo Ledger
            </span>
            <span className="stamp stamp--mor">
              542 ms total
            </span>
          </div>

          <div className="space-y-5 p-5 sm:p-7">
            {/* User question bubble */}
            <div data-demo-q className="flex justify-end">
              <div className="rounded-[2px] rounded-br-xs bg-sindoor px-4 py-2.5 text-sm font-medium text-khadi">
                Why did returns go up in March?
              </div>
            </div>

            {/* Assistant card */}
            <div className="space-y-4 rounded-[2px] border border-zari/45 bg-khadi/35 p-2.5 sm:p-5">
              {/* Step checklist */}
              <div className="rounded-[2px] border border-zari/40 bg-khadi/70 px-2.5 py-3 sm:px-4">
                <div className="flex items-center justify-between text-xs font-medium text-ink-soft">
                  <span>Agent steps</span>
                  <span className="whitespace-nowrap font-mono">542 ms total</span>
                </div>
                <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {DEMO_STEPS.map((step) => (
                    <li
                      key={step.label}
                      data-demo-step
                      className="flex items-center justify-between rounded-[2px] bg-ivory/80 px-2.5 py-1.5 text-xs"
                    >
                      <span className="flex items-center gap-2 text-ink">
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-mor/15 text-mor">
                          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                            <path d="M20 6L9 17l-5-5" />
                          </svg>
                        </span>
                        <span>{step.label}</span>
                      </span>
                      <span className="font-mono text-[11px] text-ink-soft">
                        {step.ms}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Narrative + Chart grid */}
              <div className="grid gap-5 md:grid-cols-12 md:items-center">
                <div data-demo-answer className="space-y-2 md:col-span-6">
                  <p className="text-sm leading-6 text-ink">
                    Returns spiked to <strong className="font-semibold text-neel">₹94,000 in March</strong> (+80.7%
                    over February), driven largely by size-exchange returns on festive ethnic wear
                    shipped to Bengaluru and Pune.
                  </p>
                  <p className="text-xs text-ink-soft">
                    Checked against 1,420 return rows · customer phones and emails excluded.
                  </p>
                </div>

                <div className="rounded-[2px] border border-zari/40 bg-ivory p-3.5 md:col-span-6">
                  <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-ink-soft">
                    <span>monthly_returns by month</span>
                    <span className="font-mono uppercase text-mor">BAR</span>
                  </div>
                  <svg viewBox="0 0 240 100" className="h-24 w-full" aria-hidden="true">
                    <line x1="12" y1="82" x2="228" y2="82" stroke="#E5DAC6" strokeWidth="1" />
                    {DEMO_BARS.map((bar, idx) => {
                      const x = 22 + idx * 54;
                      const isPeak = bar.month === "Mar";
                      return (
                        <g key={bar.month}>
                          <text
                            x={x + 17}
                            y={82 - bar.height - 5}
                            textAnchor="middle"
                            className={`font-mono text-[9px] font-semibold ${
                              isPeak ? "fill-sindoor" : "fill-mor"
                            }`}
                          >
                            {bar.value}
                          </text>
                          <rect
                            data-demo-bar
                            data-h={bar.height}
                            x={x}
                            y={82 - bar.height}
                            width="34"
                            height={bar.height}
                            rx="4"
                            fill={isPeak ? "#B3261E" : "#0F6E6E"}
                            fillOpacity={isPeak ? 0.92 : 0.78}
                          />
                          <text
                            x={x + 17}
                            y="95"
                            textAnchor="middle"
                            className="fill-ink-soft font-mono text-[9px]"
                          >
                            {bar.month}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              {/* SQL Preview */}
              <div
                data-demo-sql
                className="rounded-[2px] border border-zari/40 bg-khadi px-3.5 py-2.5"
              >
                <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-neel">
                  <span>SQL (verified read-only)</span>
                  <span className="font-mono text-mor">LIMIT 100</span>
                </div>
                <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-ink">
                  <code>
                    SELECT strftime(return_date, &apos;%b&apos;) AS month, SUM(amount) AS monthly_returns FROM returns GROUP BY 1 ORDER BY MIN(return_date) LIMIT 100;
                  </code>
                </pre>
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
