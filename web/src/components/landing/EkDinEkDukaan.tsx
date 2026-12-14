"use client";

import { useRef, useState } from "react";
import {
  ChaiGlass,
  Diya,
  KiranaCounter,
  ShopShutter,
} from "@/components/bharat";
import { DrawSVGPlugin, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

const PHASES = [
  { id: "subah", label: "Subah", devanagari: "सुबह", time: "07:30 AM" },
  { id: "dopahar", label: "Dopahar", devanagari: "दोपहर", time: "01:45 PM" },
  { id: "shaam", label: "Shaam", devanagari: "शाम", time: "06:30 PM" },
  { id: "raat", label: "Raat", devanagari: "रात", time: "09:45 PM" },
] as const;

const DOPAHAR_ROWS = [
  { id: "#104", mode: "UPI", item: "Filter coffee & jaggery", amount: "₹480" },
  { id: "#105", mode: "Cash", item: "Sona Masoori 25 kg", amount: "₹1,240" },
  { id: "#106", mode: "UPI", item: "Coconut oil 1 L", amount: "₹320" },
  { id: "#107", mode: "UPI", item: "Cardamom & cashews", amount: "₹890" },
] as const;

const RAAT_BARS = [
  { item: "Rice", amount: "₹18.4k", height: 68 },
  { item: "Oil", amount: "₹11.2k", height: 42 },
  { item: "Coffee", amount: "₹8.9k", height: 34 },
  { item: "Jaggery", amount: "₹6.4k", height: 24 },
] as const;

const SHAAM_DIYA_PHASES = [0, 1, 2, 3] as const;

export function EkDinEkDukaan() {
  const scopeRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [activePhase, setActivePhase] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Mobile (< 768px): stacked vertical flow with simple reveals, no pinning
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        const panels = gsap.utils.toArray<HTMLElement>("[data-ekdin-panel]");
        panels.forEach((panel) => {
          gsap.from(panel, {
            y: 18,
            opacity: 0,
            duration: 0.6,
            ease: "expo.out",
            scrollTrigger: {
              trigger: panel,
              start: "top 92%",
              once: true,
            },
          });
        });

        gsap.from("[data-subah-shutter] [data-shutter-curtain]", {
          y: 90,
          duration: 0.85,
          ease: "power2.out",
          scrollTrigger: {
            trigger: "[data-ekdin-panel='subah']",
            start: "top 86%",
            once: true,
          },
        });

        gsap.from("[data-dopahar-row]", {
          opacity: 0,
          y: 8,
          duration: 0.4,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: {
            trigger: "[data-ekdin-panel='dopahar']",
            start: "top 84%",
            once: true,
          },
        });

        gsap.from("[data-shaam-diya] [data-diya-ignition]", {
          scale: 0.2,
          opacity: 0,
          duration: 0.45,
          stagger: 0.12,
          ease: "back.out(1.7)",
          scrollTrigger: {
            trigger: "[data-ekdin-panel='shaam']",
            start: "top 84%",
            once: true,
          },
        });

        gsap.from("[data-raat-bar]", {
          scaleY: 0,
          transformOrigin: "bottom center",
          duration: 0.55,
          stagger: 0.07,
          ease: "expo.out",
          scrollTrigger: {
            trigger: "[data-ekdin-panel='raat']",
            start: "top 84%",
            once: true,
          },
        });
      });

      // Desktop (>= 768px) with motion enabled: pinned 4-panel horizontal scroll
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        void DrawSVGPlugin;
        void ScrollTrigger;

        const pinEl = pinRef.current;
        if (!pinEl) {
          return;
        }

        gsap.set("[data-sky-dopahar], [data-sky-shaam], [data-sky-raat]", { opacity: 0 });
        gsap.set("[data-ekdin-kolam-progress]", { drawSVG: "0%" });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinEl,
            start: "top top",
            end: "+=2800",
            pin: true,
            scrub: 0.45,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 10,
            onUpdate: (self) => {
              const p = self.progress;
              const next = p < 0.22 ? 0 : p < 0.55 ? 1 : p < 0.84 ? 2 : 3;
              setActivePhase((prev) => (prev === next ? prev : next));
            },
          },
        });

        // Horizontal 4-panel track scrub + continuous morning-to-night sky crossfade + kolam progress line
        tl.to("[data-ekdin-track]", { xPercent: -75, ease: "none", duration: 3 }, 0)
          .to("[data-ekdin-kolam-progress]", { drawSVG: "100%", ease: "none", duration: 3 }, 0)
          .to("[data-sky-dopahar]", { opacity: 1, ease: "none", duration: 0.85 }, 0.15)
          .to("[data-sky-shaam]", { opacity: 1, ease: "none", duration: 0.85 }, 1.05)
          .to("[data-sky-raat]", { opacity: 1, ease: "none", duration: 0.85 }, 1.9)

          // Panel 1 — Subah: shutter rolls up, sheet card lands
          .fromTo(
            "[data-subah-shutter] [data-shutter-curtain]",
            { y: 132 },
            { y: 0, duration: 0.52, ease: "power2.out" },
            0,
          )
          .fromTo(
            "[data-subah-sheet]",
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.35, ease: "expo.out" },
            0.18,
          )

          // Panel 2 — Dopahar: UPI QR stand pulses + ledger rows tick in
          .fromTo(
            "[data-dopahar-counter] [data-kirana-qr-ring]",
            { scale: 0.72, opacity: 0.95, transformOrigin: "center center" },
            { scale: 1.75, opacity: 0, duration: 0.55, ease: "expo.out" },
            0.62,
          )
          .fromTo(
            "[data-dopahar-counter] [data-kirana-qr-ring-2]",
            { scale: 0.75, opacity: 0.8, transformOrigin: "center center" },
            { scale: 2.05, opacity: 0, duration: 0.6, ease: "expo.out" },
            0.72,
          )
          .fromTo(
            "[data-dopahar-counter] [data-kirana-qr-ting]",
            { scale: 0.6, opacity: 0, transformOrigin: "bottom left" },
            { scale: 1.05, opacity: 1, duration: 0.28, ease: "back.out(2)" },
            0.64,
          )
          .fromTo(
            "[data-dopahar-row]",
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.22, stagger: 0.11, ease: "expo.out" },
            0.66,
          )

          // Panel 3 — Shaam: counter glows, diyas light one by one, question appears
          .fromTo(
            "[data-shaam-glow]",
            { opacity: 0 },
            { opacity: 1, duration: 0.45, ease: "sine.out" },
            1.42,
          )
          .fromTo(
            "[data-shaam-diya] [data-diya-ignition]",
            { scale: 0.18, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.28,
              stagger: 0.12,
              ease: "back.out(1.8)",
            },
            1.45,
          )
          .fromTo(
            "[data-shaam-question]",
            { opacity: 0, y: 12, scale: 0.97 },
            { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "expo.out" },
            1.68,
          )

          // Panel 4 — Raat: shutter settles half-down, answer card + mini teal bars + SQL chip
          .fromTo(
            "[data-raat-shutter] [data-shutter-curtain]",
            { y: -52 },
            { y: 0, duration: 0.45, ease: "power2.out" },
            2.22,
          )
          .fromTo(
            "[data-raat-card]",
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.35, ease: "expo.out" },
            2.28,
          )
          .fromTo(
            "[data-raat-bar]",
            { scaleY: 0, transformOrigin: "bottom center" },
            { scaleY: 1, duration: 0.32, stagger: 0.06, ease: "expo.out" },
            2.42,
          )
          .fromTo(
            "[data-raat-sql]",
            { opacity: 0, y: 6 },
            { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" },
            2.62,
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

  const currentPhase = PHASES[activePhase] ?? PHASES[0];

  return (
    <section
      id="ek-din-ek-dukaan"
      ref={scopeRef}
      aria-label="Ek din, ek dukaan — one day in an Indian shop"
      className="relative bg-khadi py-12 motion-safe:md:py-0"
    >
      {/* Mobile / reduced-motion section heading */}
      <div className="mx-auto mb-8 max-w-6xl px-4 sm:px-6 motion-safe:md:hidden">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sindoor">
          Ek din, ek dukaan · <span className="font-devanagari text-sm tracking-normal">एक दिन, एक दुकान</span>
        </span>
        <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-neel">
          One day, one shop.
        </h2>
      </div>

      {/* Pinned desktop stage (vertical stack on < 768px and under reduced motion) */}
      <div
        ref={pinRef}
        className="relative overflow-hidden motion-safe:md:flex motion-safe:md:h-screen motion-safe:md:min-h-[640px] motion-safe:md:flex-col"
      >
        {/* Scrubbed multi-layer sky backdrop (desktop motion only) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden motion-safe:md:block"
        >
          {/* Subah: soft rose-amber dawn */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#FDEBD0_0%,#F8D19A_48%,#F6EFE3_100%)]" />
          {/* Dopahar: bright golden midday */}
          <div
            data-sky-dopahar
            className="absolute inset-0 bg-[linear-gradient(180deg,#FCE8AD_0%,#F6C36B_52%,#EFE0C4_100%)] opacity-0"
          />
          {/* Shaam: warm dusk terracotta & indigo */}
          <div
            data-sky-shaam
            className="absolute inset-0 bg-[linear-gradient(180deg,#ED8B45_0%,#BA4D32_52%,#31456A_100%)] opacity-0"
          />
          {/* Raat: coastal night indigo */}
          <div
            data-sky-raat
            className="absolute inset-0 bg-[linear-gradient(180deg,#23395B_0%,#16243B_58%,#0D192B_100%)] opacity-0"
          >
            {/* Quiet night sky star specks & soft crescent glow */}
            <svg
              viewBox="0 0 1200 400"
              className="h-64 w-full opacity-75"
              fill="none"
            >
              {[
                [140, 88, 1.4],
                [275, 56, 1.1],
                [420, 110, 1.5],
                [610, 68, 1.2],
                [790, 96, 1.4],
                [930, 52, 1.6],
                [1080, 128, 1.2],
              ].map(([cx, cy, r]) => (
                <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#FFFDF9" fillOpacity="0.65" />
              ))}
              <path
                d="M1040 72 A22 22 0 1 0 1068 98 A18 18 0 1 1 1040 72 Z"
                fill="#FCE29C"
                fillOpacity="0.82"
              />
            </svg>
          </div>
        </div>

        {/* Desktop pinned header bar */}
        <div className="relative z-20 hidden pt-18 motion-safe:md:block">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-zari/55 bg-ivory/90 px-4 py-1.5 shadow-xs backdrop-blur-xs">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-sindoor">
                Ek din, ek dukaan
              </span>
              <span className="text-zari" aria-hidden="true">·</span>
              <span className="font-devanagari text-sm text-neel">
                एक दिन, एक दुकान
              </span>
            </div>

            <div className="inline-flex items-center gap-2.5 rounded-full border border-zari/55 bg-ivory/90 px-4 py-1.5 shadow-xs backdrop-blur-xs">
              <span className="h-2 w-2 rounded-full bg-marigold" aria-hidden="true" />
              <span className="font-display text-sm font-semibold text-neel">
                {currentPhase.label}
              </span>
              <span className="font-devanagari text-sm text-sindoor">
                {currentPhase.devanagari}
              </span>
              <span className="font-mono text-[11px] text-ink-soft">
                {currentPhase.time}
              </span>
            </div>
          </div>
        </div>

        {/* 4-panel horizontal track (vertical stack on mobile & reduced motion) */}
        <div className="relative z-10 motion-safe:md:flex-1 motion-safe:md:overflow-hidden">
          <div
            data-ekdin-track
            className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 motion-safe:md:mx-0 motion-safe:md:h-full motion-safe:md:w-[400%] motion-safe:md:max-w-none motion-safe:md:flex-row motion-safe:md:gap-0 motion-safe:md:px-0"
          >
            {/* PANEL 1: SUBAH (Morning) */}
            <article
              data-ekdin-panel="subah"
              className="flex items-center rounded-3xl border border-zari/55 bg-[linear-gradient(180deg,#FDEBD0_0%,#F8D19A_52%,#F6EFE3_100%)] p-5 shadow-sm sm:p-8 motion-safe:md:h-full motion-safe:md:w-1/4 motion-safe:md:shrink-0 motion-safe:md:rounded-none motion-safe:md:border-0 motion-safe:md:bg-none motion-safe:md:p-0 motion-safe:md:shadow-none"
            >
              <div className="mx-auto grid w-full max-w-6xl items-center gap-8 motion-safe:md:grid-cols-12 motion-safe:md:px-6">
                <div className="motion-safe:md:col-span-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-zari/60 bg-ivory/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-sindoor">
                    01 · Subah · <span className="font-devanagari text-sm tracking-normal">सुबह</span>
                  </span>
                  <h3 className="font-display mt-3 text-2xl font-semibold tracking-tight text-neel sm:text-3xl lg:text-4xl">
                    Open shop. Upload last month&apos;s sheet.
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-ink sm:text-base sm:leading-7">
                    Morning chai cools beside the counter while Munshi indexes
                    your workbook—dates, items, and rupees ready before the first
                    bill.
                  </p>
                  <div
                    data-subah-sheet
                    className="mt-5 inline-flex items-center gap-3 rounded-xl border border-zari/65 bg-ivory px-3.5 py-2.5 shadow-2xs"
                  >
                    <span className="rounded-md bg-mor/12 px-2 py-1 font-mono text-[11px] font-semibold text-mor">
                      .XLSX
                    </span>
                    <div className="text-left">
                      <p className="font-mono text-xs font-semibold text-ink">
                        oct_sales_ledger.xlsx
                      </p>
                      <p className="text-[11px] text-ink-soft">
                        14,200 rows · PII masked
                      </p>
                    </div>
                  </div>
                </div>

                <div className="motion-safe:md:col-span-7">
                  <div className="relative mx-auto max-w-[480px] overflow-hidden rounded-2xl border border-[#8E6536]/55 bg-gradient-to-b from-[#FAF0DF] to-[#EFE1C8] p-3 pt-4 shadow-[0_20px_44px_-18px_rgba(31,26,23,0.28)] sm:p-5">
                    {/* Shop interior counter + steaming cutting chai */}
                    <div className="relative pt-8 sm:pt-10">
                      <KiranaCounter className="w-full" />
                      <div className="absolute right-3 bottom-12 z-10 w-12 sm:right-6 sm:bottom-14 sm:w-14">
                        <ChaiGlass className="w-full" />
                      </div>
                    </div>

                    {/* Rolling steel ShopShutter across the top of the bay */}
                    <div
                      data-subah-shutter
                      className="pointer-events-none absolute inset-x-2 top-1 z-20 sm:inset-x-4"
                    >
                      <ShopShutter openProgress={0.9} className="w-full" />
                    </div>
                  </div>
                </div>
              </div>
            </article>

            {/* PANEL 2: DOPAHAR (Afternoon) */}
            <article
              data-ekdin-panel="dopahar"
              className="flex items-center rounded-3xl border border-zari/55 bg-[linear-gradient(180deg,#FCE8AD_0%,#F6C36B_52%,#EFE0C4_100%)] p-5 shadow-sm sm:p-8 motion-safe:md:h-full motion-safe:md:w-1/4 motion-safe:md:shrink-0 motion-safe:md:rounded-none motion-safe:md:border-0 motion-safe:md:bg-none motion-safe:md:p-0 motion-safe:md:shadow-none"
            >
              <div className="mx-auto grid w-full max-w-6xl items-center gap-8 motion-safe:md:grid-cols-12 motion-safe:md:px-6">
                <div className="motion-safe:md:col-span-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-zari/60 bg-ivory/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-sindoor">
                    02 · Dopahar · <span className="font-devanagari text-sm tracking-normal">दोपहर</span>
                  </span>
                  <h3 className="font-display mt-3 text-2xl font-semibold tracking-tight text-neel sm:text-3xl lg:text-4xl">
                    Sales pour in, by UPI and cash.
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-ink sm:text-base sm:leading-7">
                    Peak midday rush across the counter. Every QR scan and cash
                    slip writes straight into the afternoon ledger.
                  </p>
                </div>

                <div className="space-y-3 motion-safe:md:col-span-7">
                  {/* Live ticking ledger rows */}
                  <div className="mx-auto max-w-[480px] rounded-2xl border border-zari/65 bg-ivory/95 p-3.5 shadow-sm">
                    <div className="mb-2 flex items-center justify-between border-b border-sindoor/20 pb-1.5 text-[11px] font-medium text-ink-soft">
                      <span className="font-mono uppercase tracking-wider text-neel">
                        Midday Cash &amp; UPI Stream
                      </span>
                      <span className="rounded-full bg-mor/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-mor">
                        LIVE TALLY
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {DOPAHAR_ROWS.map((row) => (
                        <li
                          key={row.id}
                          data-dopahar-row
                          className="flex items-center justify-between gap-2 rounded-lg bg-khadi/65 px-2.5 py-1.5 text-xs"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="font-mono text-[10px] text-ink-soft">
                              {row.id}
                            </span>
                            <span
                              className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                row.mode === "UPI"
                                  ? "bg-mor/15 text-mor"
                                  : "bg-haldi/25 text-ink"
                              }`}
                            >
                              {row.mode}
                            </span>
                            <span className="truncate font-medium text-ink">
                              {row.item}
                            </span>
                          </div>
                          <span className="shrink-0 font-mono font-semibold text-neel">
                            {row.amount}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* KiranaCounter with pulsing blank UPI QR stand */}
                  <div
                    data-dopahar-counter
                    className="mx-auto max-w-[390px] rounded-2xl border border-zari/50 bg-ivory/65 px-3 pt-2 pb-1"
                  >
                    <KiranaCounter pulseQr pulseMode="external" className="w-full" />
                  </div>
                </div>
              </div>
            </article>

            {/* PANEL 3: SHAAM (Evening) */}
            <article
              data-ekdin-panel="shaam"
              className="flex items-center rounded-3xl border border-zari/55 bg-[linear-gradient(180deg,#ED8B45_0%,#BA4D32_52%,#31456A_100%)] p-5 shadow-sm sm:p-8 motion-safe:md:h-full motion-safe:md:w-1/4 motion-safe:md:shrink-0 motion-safe:md:rounded-none motion-safe:md:border-0 motion-safe:md:bg-none motion-safe:md:p-0 motion-safe:md:shadow-none"
            >
              <div className="mx-auto grid w-full max-w-6xl items-center gap-8 motion-safe:md:grid-cols-12 motion-safe:md:px-6">
                <div className="rounded-2xl border border-zari/65 bg-ivory/95 p-5 shadow-md backdrop-blur-xs motion-safe:md:col-span-5 sm:p-6">
                  <span className="inline-flex items-center gap-2 rounded-full border border-zari/60 bg-khadi px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-sindoor">
                    03 · Shaam · <span className="font-devanagari text-sm tracking-normal">शाम</span>
                  </span>
                  <h3 className="font-display mt-3 text-2xl font-semibold tracking-tight text-neel sm:text-3xl">
                    Ask: &lsquo;Aaj sabse zyada kya bika?&rsquo; (what sold most today?)
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-ink-soft sm:text-base">
                    Evening diyas light one by one across the shopfront. Ask in
                    natural Hinglish without flipping through a single register.
                  </p>
                  <div
                    data-shaam-question
                    className="mt-4 rounded-xl rounded-br-xs bg-sindoor px-4 py-2.5 text-sm font-medium text-khadi shadow-xs"
                  >
                    <span>&ldquo;Aaj sabse zyada kya bika?&rdquo;</span>
                    <span className="font-devanagari mt-0.5 block text-xs text-khadi/85">
                      आज सबसे ज़्यादा क्या बिका?
                    </span>
                  </div>
                </div>

                <div className="motion-safe:md:col-span-7">
                  <div className="relative mx-auto max-w-[480px] overflow-hidden rounded-2xl border border-zari/55 bg-[#23395B]/90 px-4 pt-4 pb-3 shadow-[0_24px_50px_-18px_rgba(16,24,42,0.55)]">
                    {/* Warm dusk lamp wash illuminating the counter */}
                    <div
                      data-shaam-glow
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_65%,rgba(255,214,122,0.34)_0%,rgba(242,140,40,0.12)_55%,transparent_100%)]"
                    />
                    <div className="relative z-10">
                      <KiranaCounter eveningGlow className="w-full" />
                    </div>
                    {/* 4 diyas along the counter edge that light one by one */}
                    <div className="relative z-20 -mt-3 flex items-end justify-around border-t border-zari/30 pt-2">
                      {SHAAM_DIYA_PHASES.map((phase) => (
                        <div key={phase} data-shaam-diya>
                          <Diya phase={phase} size="sm" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </article>

            {/* PANEL 4: RAAT (Night) */}
            <article
              data-ekdin-panel="raat"
              className="flex items-center rounded-3xl border border-zari/55 bg-[linear-gradient(180deg,#23395B_0%,#16243B_60%,#0D192B_100%)] p-5 shadow-sm sm:p-8 motion-safe:md:h-full motion-safe:md:w-1/4 motion-safe:md:shrink-0 motion-safe:md:rounded-none motion-safe:md:border-0 motion-safe:md:bg-none motion-safe:md:p-0 motion-safe:md:shadow-none"
            >
              <div className="mx-auto grid w-full max-w-6xl items-center gap-8 motion-safe:md:grid-cols-12 motion-safe:md:px-6">
                <div className="motion-safe:md:col-span-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-zari/50 bg-[#1B2F4D] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-haldi">
                    04 · Raat · <span className="font-devanagari text-sm tracking-normal">रात</span>
                  </span>
                  <h3 className="font-display mt-3 text-2xl font-semibold tracking-tight text-khadi sm:text-3xl lg:text-4xl">
                    Munshi answers, with the proof.
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-khadi/85 sm:text-base sm:leading-7">
                    Shutter half drawn for the night. Close your day with the
                    exact figure, a clean breakdown, and inspectable read-only
                    SQL.
                  </p>
                </div>

                <div className="relative mx-auto w-full max-w-[490px] space-y-2.5 motion-safe:md:col-span-7">
                  {/* Quiet night storefront with shutter half down */}
                  <div
                    data-raat-shutter
                    className="mx-auto max-w-[235px] overflow-hidden rounded-xl border border-zari/40 bg-[#111E33] px-2 pt-1.5 shadow-md"
                  >
                    <ShopShutter openProgress={0.5} className="w-full" />
                  </div>

                  {/* Munshi answer card: mini mor-teal bar chart + SQL chip */}
                  <div
                    data-raat-card
                    className="rounded-2xl border border-zari/75 bg-ivory p-4 shadow-[0_20px_48px_-16px_rgba(8,14,26,0.65)] sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-zari/35 pb-2.5">
                      <span className="text-xs font-semibold text-neel">
                        Sona Masoori Rice led today — ₹18,450 (24 bills)
                      </span>
                      <span className="shrink-0 rounded-full border border-mor/30 bg-mor/10 px-2 py-0.5 font-mono text-[10px] font-medium text-mor">
                        VERIFIED
                      </span>
                    </div>

                    {/* Mini mor-teal bar chart */}
                    <div className="mt-3 rounded-xl border border-zari/35 bg-khadi/50 p-2.5">
                      <svg
                        viewBox="0 0 280 96"
                        className="h-22 w-full"
                        role="img"
                        aria-label="Bar chart of top items sold today: Rice 18.4k, Oil 11.2k, Coffee 8.9k, Jaggery 6.4k"
                      >
                        <line x1="14" y1="78" x2="266" y2="78" stroke="#C9A227" strokeWidth="1" />
                        {RAAT_BARS.map((bar, idx) => {
                          const x = 28 + idx * 62;
                          return (
                            <g key={bar.item}>
                              <text
                                x={x + 17}
                                y={78 - bar.height - 4}
                                textAnchor="middle"
                                className="fill-mor font-mono text-[9px] font-semibold"
                              >
                                {bar.amount}
                              </text>
                              <rect
                                data-raat-bar
                                x={x}
                                y={78 - bar.height}
                                width="34"
                                height={bar.height}
                                rx="4"
                                fill="#0F6E6E"
                                fillOpacity={idx === 0 ? 1 : 0.82 - idx * 0.1}
                              />
                              <text
                                x={x + 17}
                                y="91"
                                textAnchor="middle"
                                className="fill-ink-soft font-mono text-[9px]"
                              >
                                {bar.item}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>

                    {/* SQL chip */}
                    <div
                      data-raat-sql
                      className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-zari/45 bg-khadi px-3 py-2"
                    >
                      <code className="truncate font-mono text-[11px] text-ink">
                        SELECT item, SUM(amount) FROM daily_sales GROUP BY 1 ORDER BY 2 DESC LIMIT 4;
                      </code>
                      <span className="shrink-0 rounded bg-neel px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-khadi">
                        SQL
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>

        {/* Bottom Kolam progress line (desktop pinned mode) */}
        <div className="relative z-20 hidden pb-5 motion-safe:md:block">
          <div className="mx-auto max-w-3xl px-6">
            <div className="flex items-center gap-4 rounded-full border border-zari/60 bg-ivory/90 px-5 py-2 shadow-sm backdrop-blur-xs">
              <div className="flex shrink-0 items-center gap-3 text-[11px] font-medium">
                {PHASES.map((phase, idx) => (
                  <span
                    key={phase.id}
                    className={`transition-colors ${
                      activePhase === idx
                        ? "font-semibold text-sindoor"
                        : "text-ink-soft"
                    }`}
                  >
                    {phase.label}
                  </span>
                ))}
              </div>

              <svg
                aria-hidden="true"
                viewBox="0 0 360 28"
                className="h-6 flex-1"
                fill="none"
              >
                {[18, 126, 234, 342].map((cx, idx) => (
                  <circle
                    key={cx}
                    cx={cx}
                    cy="14"
                    r={activePhase >= idx ? "3.2" : "2.3"}
                    fill={activePhase >= idx ? "#B3261E" : "#C9A227"}
                  />
                ))}
                <path
                  d="M 18 14 C 36 3, 54 3, 72 14 C 90 25, 108 25, 126 14 C 144 3, 162 3, 180 14 C 198 25, 216 25, 234 14 C 252 3, 270 3, 288 14 C 306 25, 324 25, 342 14"
                  stroke="#C9A227"
                  strokeOpacity="0.35"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path
                  data-ekdin-kolam-progress
                  d="M 18 14 C 36 3, 54 3, 72 14 C 90 25, 108 25, 126 14 C 144 3, 162 3, 180 14 C 198 25, 216 25, 234 14 C 252 3, 270 3, 288 14 C 306 25, 324 25, 342 14"
                  stroke="#B3261E"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
