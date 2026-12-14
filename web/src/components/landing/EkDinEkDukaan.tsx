"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { UpiQrStand } from "@/components/bharat";
import { MunshiJi } from "./MunshiJi";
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

// Flame coordinates aligned to the real diyas along the parapet in diyas-dusk.webp
const SHAAM_FLAME_GLOWS = [
  { left: "11%", top: "61%", size: "h-16 w-16", delay: 0 },
  { left: "21%", top: "64%", size: "h-20 w-20", delay: 0.45 },
  { left: "32%", top: "65%", size: "h-24 w-24", delay: 0.9 },
  { left: "54%", top: "69%", size: "h-28 w-28", delay: 0.25 },
] as const;

function DayToNightTintOverlay({ phase }: { phase: "subah" | "dopahar" | "shaam" | "raat" }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]">
      {/* Subah: soft rose-amber morning warmth */}
      <div
        className={`absolute inset-0 bg-[linear-gradient(180deg,rgba(253,235,208,0.36)_0%,rgba(248,209,154,0.22)_52%,rgba(246,239,227,0.1)_100%)] mix-blend-soft-light ${
          phase === "subah" ? "opacity-100" : "hidden motion-safe:md:block"
        }`}
      />
      {/* Dopahar: golden midday sunlight */}
      <div
        data-sky-dopahar
        className={`absolute inset-0 bg-[linear-gradient(180deg,rgba(252,232,173,0.42)_0%,rgba(246,195,107,0.3)_52%,rgba(239,224,196,0.14)_100%)] mix-blend-soft-light ${
          phase === "dopahar"
            ? "opacity-100 motion-safe:md:opacity-0"
            : "hidden motion-safe:md:block motion-safe:md:opacity-0"
        }`}
      />
      {/* Shaam: warm dusk terracotta & twilight indigo */}
      <div
        data-sky-shaam
        className={`absolute inset-0 bg-[linear-gradient(180deg,rgba(237,139,69,0.38)_0%,rgba(186,77,50,0.36)_54%,rgba(49,69,106,0.46)_100%)] mix-blend-multiply ${
          phase === "shaam"
            ? "opacity-100 motion-safe:md:opacity-0"
            : "hidden motion-safe:md:block motion-safe:md:opacity-0"
        }`}
      />
      {/* Raat: coastal night indigo */}
      <div
        data-sky-raat
        className={`absolute inset-0 bg-[linear-gradient(180deg,rgba(35,57,91,0.52)_0%,rgba(22,36,59,0.58)_58%,rgba(13,25,43,0.66)_100%)] mix-blend-multiply ${
          phase === "raat"
            ? "opacity-100 motion-safe:md:opacity-0"
            : "hidden motion-safe:md:block motion-safe:md:opacity-0"
        }`}
      />
    </div>
  );
}

export function EkDinEkDukaan() {
  const scopeRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [activePhase, setActivePhase] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Mobile (< 768px): stacked panels with 4:5 photo crops, subtle parallax, and simple reveals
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

          const photo = panel.querySelector<HTMLElement>("[data-ekdin-photo]");
          if (photo) {
            gsap.fromTo(
              photo,
              { yPercent: -6 },
              {
                yPercent: 6,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          }
        });

        gsap.fromTo("[data-subah-roller]", { clipPath: "inset(0% 0% 0% 0%)" }, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 1.1,
          ease: "power3.inOut",
          scrollTrigger: {
            trigger: "[data-ekdin-panel='subah']",
            start: "top 86%",
            once: true,
          },
        });

        const dopaharTl = gsap.timeline({
          scrollTrigger: {
            trigger: "[data-ekdin-panel='dopahar']",
            start: "top 84%",
            once: true,
          },
        });
        dopaharTl
          .fromTo(
            "[data-dopahar-counter] [data-kirana-qr-ring]",
            { scale: 0.72, opacity: 0.92, transformOrigin: "center center" },
            { scale: 1.7, opacity: 0, duration: 0.85, ease: "expo.out" },
            0,
          )
          .fromTo(
            "[data-dopahar-counter] [data-kirana-qr-ring-2]",
            { scale: 0.75, opacity: 0.78, transformOrigin: "center center" },
            { scale: 2.0, opacity: 0, duration: 0.9, ease: "expo.out" },
            0.12,
          )
          .fromTo(
            "[data-dopahar-counter] [data-kirana-qr-ting]",
            { scale: 0.6, opacity: 0, transformOrigin: "bottom left" },
            { scale: 1.05, opacity: 1, duration: 0.35, ease: "back.out(2)" },
            0.05,
          )
          .from(
            "[data-dopahar-row]",
            { opacity: 0, y: 8, duration: 0.4, stagger: 0.08, ease: "expo.out" },
            0.1,
          );

        gsap.from("[data-shaam-question]", {
          opacity: 0,
          y: 10,
          duration: 0.5,
          ease: "expo.out",
          scrollTrigger: {
            trigger: "[data-ekdin-panel='shaam']",
            start: "top 84%",
            once: true,
          },
        });

        const flameFlickers = gsap.utils.toArray<HTMLElement>("[data-shaam-flame-glow]").map(
          (glow, idx) =>
            gsap.fromTo(
              glow,
              { opacity: 0.34, scale: 0.92 },
              {
                opacity: 0.74,
                scale: 1.08,
                duration: 1.55 + (idx % 3) * 0.3,
                delay: idx * 0.22,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
                paused: true,
              },
            ),
        );

        const shaamSt = ScrollTrigger.create({
          trigger: "[data-ekdin-panel='shaam']",
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            flameFlickers.forEach((tw) => (self.isActive ? tw.play() : tw.pause()));
          },
        });
        if (shaamSt.isActive) {
          flameFlickers.forEach((tw) => tw.play());
        }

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

        // Horizontal 4-panel track scrub + continuous day-to-night tint overlay + kolam progress line
        tl.to("[data-ekdin-track]", { xPercent: -75, ease: "none", duration: 3 }, 0)
          .to("[data-ekdin-kolam-progress]", { drawSVG: "100%", ease: "none", duration: 3 }, 0)
          .to("[data-sky-dopahar]", { opacity: 1, ease: "none", duration: 0.85 }, 0.15)
          .to("[data-sky-shaam]", { opacity: 1, ease: "none", duration: 0.85 }, 1.05)
          .to("[data-sky-raat]", { opacity: 1, ease: "none", duration: 0.85 }, 1.9)

          // Subtle photo parallax (yPercent ±6) across each panel's horizontal passage
          .fromTo(
            "[data-ekdin-panel='subah'] [data-ekdin-photo]",
            { yPercent: -6 },
            { yPercent: 6, ease: "none", duration: 1.2 },
            0,
          )
          .fromTo(
            "[data-ekdin-panel='dopahar'] [data-ekdin-photo]",
            { yPercent: -6 },
            { yPercent: 6, ease: "none", duration: 1.8 },
            0.2,
          )
          .fromTo(
            "[data-ekdin-panel='shaam'] [data-ekdin-photo]",
            { yPercent: -6 },
            { yPercent: 6, ease: "none", duration: 1.8 },
            1.05,
          )
          .fromTo(
            "[data-ekdin-panel='raat'] [data-ekdin-photo]",
            { yPercent: -6 },
            { yPercent: 6, ease: "none", duration: 1.2 },
            1.8,
          )

          // Panel 1 — Subah: shutter rolls up revealing chai-counter.webp, sheet card lands
          .fromTo(
            "[data-subah-roller]",
            { clipPath: "inset(0% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 100% 0%)", duration: 0.55, ease: "power2.inOut" },
            0,
          )
          .fromTo(
            "[data-subah-sheet]",
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.35, ease: "expo.out" },
            0.18,
          )

          // Panel 2 — Dopahar: UPI QR stand pulses + translucent ledger rows tick in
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

          // Panel 3 — Shaam: warm dusk glow rises, question chip floats in the empty sky
          .fromTo(
            "[data-shaam-glow]",
            { opacity: 0 },
            { opacity: 1, duration: 0.45, ease: "sine.out" },
            1.42,
          )
          .fromTo(
            "[data-shaam-question]",
            { opacity: 0, y: 12, scale: 0.97 },
            { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "expo.out" },
            1.6,
          )

          // Panel 4 — Raat: shutter settles half-down, answer card + mini teal bars + SQL chip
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

        // Ambient radial-gradient flame flicker over Shaam photo's real diyas (paused off-screen)
        const desktopFlameFlickers = gsap.utils.toArray<HTMLElement>("[data-shaam-flame-glow]").map(
          (glow, idx) =>
            gsap.fromTo(
              glow,
              { opacity: 0.36, scale: 0.92 },
              {
                opacity: 0.78,
                scale: 1.1,
                duration: 1.55 + (idx % 3) * 0.3,
                delay: idx * 0.24,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
                paused: true,
              },
            ),
        );

        const pinFlickerSt = ScrollTrigger.create({
          trigger: pinEl,
          start: "top bottom",
          end: "+=3600",
          onToggle: (self) => {
            desktopFlameFlickers.forEach((tw) => (self.isActive ? tw.play() : tw.pause()));
          },
        });
        if (pinFlickerSt.isActive) {
          desktopFlameFlickers.forEach((tw) => tw.play());
        }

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
      className="relative py-12 motion-safe:md:py-0"
    >
      {/* Mobile / reduced-motion section heading */}
      <div className="mx-auto mb-8 max-w-6xl px-4 sm:px-6 motion-safe:md:hidden">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sindoor">
          Ek din, ek dukaan ·{" "}
          <span className="font-devanagari text-sm tracking-normal">एक दिन, एक दुकान</span>
        </span>
        <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-neel">
          One day, one shop.
        </h2>
      </div>

      {/* Pinned desktop stage (vertical stack on < 768px and under reduced motion) */}
      <div
        ref={pinRef}
        className="relative overflow-hidden motion-safe:md:h-screen motion-safe:md:min-h-[680px]"
      >
        {/* Desktop pinned header bar floating over top edge */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 hidden pt-18 motion-safe:md:block">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-zari/55 bg-ivory/90 px-4 py-1.5 shadow-xs backdrop-blur-xs">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-sindoor">
                Ek din, ek dukaan
              </span>
              <span className="text-zari" aria-hidden="true">
                ·
              </span>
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
        <div className="relative z-10 motion-safe:md:h-full motion-safe:md:overflow-hidden">
          <div
            data-ekdin-track
            className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 motion-safe:md:mx-0 motion-safe:md:h-full motion-safe:md:w-[400%] motion-safe:md:max-w-none motion-safe:md:flex-row motion-safe:md:gap-0 motion-safe:md:px-0"
          >
            {/* PANEL 1: SUBAH (Morning) */}
            <article
              data-ekdin-panel="subah"
              className="relative flex flex-col overflow-hidden rounded-3xl border border-zari/55 bg-[#FAF0DF] shadow-sm md:min-h-[580px] md:justify-center motion-safe:md:h-full motion-safe:md:min-h-0 motion-safe:md:w-1/4 motion-safe:md:shrink-0 motion-safe:md:rounded-none motion-safe:md:border-0 motion-safe:md:shadow-none"
            >
              {/* Photo stage: 4:5 crop on < 768px, full-panel background on >= 768px */}
              <div className="relative aspect-[4/5] w-full overflow-hidden md:absolute md:inset-0 md:aspect-auto">
                <div
                  data-ekdin-photo
                  className="relative -top-[10%] h-[120%] w-full will-change-transform"
                >
                  <Image
                    src="/landing/chai-counter.webp"
                    alt="Steaming glass of cutting chai on a sunlit wooden kirana counter beside a rolled-up teal steel shutter"
                    fill
                    sizes="100vw"
                    quality={80}
                    loading="lazy"
                    placeholder="empty"
                    className="object-cover object-[50%_center]"
                  />
                </div>

                <DayToNightTintOverlay phase="subah" />

                {/* Desktop left khadi gradient scrim for AA text contrast */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[2] hidden bg-[linear-gradient(90deg,rgba(246,239,227,0.96)_0%,rgba(246,239,227,0.9)_35%,rgba(246,239,227,0.46)_52%,transparent_70%)] md:block"
                />

                {/* Steel rolling shutter: slats roll up off the photo (open by default without JS) */}
                <div
                  data-subah-roller
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[1] [clip-path:inset(0%_0%_100%_0%)] bg-[repeating-linear-gradient(180deg,#4B6B6C_0px,#5E7F7F_10px,#3C5859_12px,#2E4647_14px)] shadow-[inset_0_-12px_24px_rgba(0,0,0,0.35)]"
                />
              </div>

              {/* Editorial copy: stacked below 4:5 photo on mobile, left column on desktop */}
              <div className="relative z-20 p-5 sm:p-8 md:mx-auto md:w-full md:max-w-6xl md:px-6 md:py-16 motion-safe:md:pt-28 motion-safe:md:pb-20">
                <div className="md:max-w-[43%]">
                  <span className="inline-flex items-center gap-2 rounded-full border border-zari/60 bg-ivory/95 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-sindoor">
                    01 · Subah ·{" "}
                    <span className="font-devanagari text-sm tracking-normal">सुबह</span>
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
                    className="mt-5 inline-flex items-center gap-3 rounded-xl border border-zari/65 bg-ivory px-3.5 py-2.5 shadow-xs"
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
                  <MunshiJi
                    pose="chai"
                    alt="Munshi ji sips his morning chai with the ledger on his lap"
                    say="Pehle chai, phir hisaab."
                    className="mt-6 w-24 sm:w-28"
                  />
                </div>
              </div>
            </article>

            {/* PANEL 2: DOPAHAR (Afternoon) */}
            <article
              data-ekdin-panel="dopahar"
              className="relative flex flex-col overflow-hidden rounded-3xl border border-zari/55 bg-[#FAF0DF] shadow-sm md:min-h-[580px] md:justify-center motion-safe:md:h-full motion-safe:md:min-h-0 motion-safe:md:w-1/4 motion-safe:md:shrink-0 motion-safe:md:rounded-none motion-safe:md:border-0 motion-safe:md:shadow-none"
            >
              {/* Photo stage: 4:5 crop on < 768px, full-panel background on >= 768px */}
              <div className="relative aspect-[4/5] w-full overflow-hidden md:absolute md:inset-0 md:aspect-auto">
                <div
                  data-ekdin-photo
                  className="relative -top-[10%] h-[120%] w-full will-change-transform"
                >
                  <Image
                    src="/landing/ledger-open.webp"
                    alt="An open red cloth bahi-khata ledger beside a brass balance scale and coins on a sunlit wooden desk"
                    fill
                    sizes="100vw"
                    quality={80}
                    loading="lazy"
                    placeholder="empty"
                    className="object-cover object-[46%_center] md:object-center"
                  />
                </div>

                <DayToNightTintOverlay phase="dopahar" />

                {/* Contrast scrims: bottom on mobile photo overlay, left on desktop */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-3/5 bg-gradient-to-t from-ink/45 via-ink/10 to-transparent md:hidden"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[2] hidden bg-[linear-gradient(90deg,rgba(246,239,227,0.96)_0%,rgba(246,239,227,0.9)_35%,rgba(246,239,227,0.44)_52%,transparent_70%)] md:block"
                />

                {/* Translucent ledger card + pulsing UPI QR stand actor */}
                <div className="absolute inset-x-3 bottom-3 z-10 flex items-end gap-2.5 md:inset-y-0 md:right-6 md:left-[45%] md:items-center md:justify-center md:gap-4 motion-safe:md:pt-24 motion-safe:md:pb-16">
                  <div className="min-w-0 flex-1 rounded-2xl border border-zari/70 bg-ivory/85 p-2.5 shadow-[0_20px_48px_-16px_rgba(31,26,23,0.34)] backdrop-blur-md sm:max-w-[440px] md:p-4">
                    <div className="mb-1.5 flex items-center justify-between border-b border-sindoor/20 pb-1 text-[10px] font-medium text-ink-soft md:mb-2 md:pb-1.5 md:text-[11px]">
                      <span className="font-mono uppercase tracking-wider text-neel">
                        Midday Cash &amp; UPI Stream
                      </span>
                      <span className="rounded-full bg-mor/12 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-mor md:text-[10px]">
                        LIVE TALLY
                      </span>
                    </div>
                    <ul className="space-y-1 md:space-y-1.5">
                      {DOPAHAR_ROWS.map((row) => (
                        <li
                          key={row.id}
                          data-dopahar-row
                          className="flex items-center justify-between gap-2 rounded-lg bg-khadi/80 px-2 py-1 text-[11px] md:px-2.5 md:py-1.5 md:text-xs"
                        >
                          <div className="flex min-w-0 items-center gap-1.5 md:gap-2">
                            <span className="font-mono text-[9.5px] text-ink-soft md:text-[10px]">
                              {row.id}
                            </span>
                            <span
                              className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9.5px] font-semibold md:text-[10px] ${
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

                  {/* Pulsing blank UPI QR stand docked beside the ledger card */}
                  <div
                    data-dopahar-counter
                    className="shrink-0 rounded-2xl border border-zari/70 bg-ivory/90 p-2 shadow-lg backdrop-blur-sm md:p-3"
                  >
                    <UpiQrStand pulseQr pulseMode="external" className="w-12 md:w-20" />
                  </div>
                </div>
              </div>

              {/* Editorial copy: stacked below 4:5 photo on mobile, left column on desktop */}
              <div className="relative z-20 p-5 sm:p-8 md:mx-auto md:w-full md:max-w-6xl md:px-6 md:py-16 motion-safe:md:pt-28 motion-safe:md:pb-20">
                <div className="md:max-w-[43%]">
                  <span className="inline-flex items-center gap-2 rounded-full border border-zari/60 bg-ivory/95 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-sindoor">
                    02 · Dopahar ·{" "}
                    <span className="font-devanagari text-sm tracking-normal">दोपहर</span>
                  </span>
                  <h3 className="font-display mt-3 text-2xl font-semibold tracking-tight text-neel sm:text-3xl lg:text-4xl">
                    Sales pour in, by UPI and cash.
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-ink sm:text-base sm:leading-7">
                    Peak midday rush across the counter. Every QR scan and cash
                    slip writes straight into the afternoon ledger.
                  </p>
                </div>
              </div>
            </article>

            {/* PANEL 3: SHAAM (Evening) */}
            <article
              data-ekdin-panel="shaam"
              className="relative flex flex-col overflow-hidden rounded-3xl border border-zari/55 bg-[#1B2B45] text-khadi shadow-sm md:min-h-[580px] md:justify-center motion-safe:md:h-full motion-safe:md:min-h-0 motion-safe:md:w-1/4 motion-safe:md:shrink-0 motion-safe:md:rounded-none motion-safe:md:border-0 motion-safe:md:shadow-none"
            >
              {/* Photo stage: 4:5 crop on < 768px, full-panel background on >= 768px */}
              <div className="relative aspect-[4/5] w-full overflow-hidden md:absolute md:inset-0 md:aspect-auto">
                <div
                  data-ekdin-photo
                  className="relative -top-[10%] h-[120%] w-full will-change-transform"
                >
                  <Image
                    src="/landing/diyas-dusk.webp"
                    alt="Row of lit clay diyas with marigold petals glowing on a rooftop parapet at dusk"
                    fill
                    sizes="100vw"
                    quality={80}
                    loading="lazy"
                    placeholder="empty"
                    className="object-cover object-[35%_center] md:object-center"
                  />
                </div>

                <DayToNightTintOverlay phase="shaam" />

                {/* Subtle animated warm radial-gradient glow over the photo's real diya flames */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2]">
                  <div
                    data-shaam-glow
                    className="absolute inset-0 bg-[radial-gradient(ellipse_56%_36%_at_34%_72%,rgba(255,214,122,0.28)_0%,rgba(242,140,40,0.1)_55%,transparent_100%)]"
                  />
                  {SHAAM_FLAME_GLOWS.map((flame) => (
                    <div
                      key={flame.left}
                      data-shaam-flame-glow
                      style={{ left: flame.left, top: flame.top }}
                      className={`absolute hidden -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,232,148,0.68)_0%,rgba(242,140,40,0.26)_45%,transparent_72%)] opacity-55 mix-blend-screen will-change-transform md:block ${flame.size}`}
                    />
                  ))}
                  {/* Soft ember halos aligned to the foreground flames on mobile 4:5 crop */}
                  <div
                    data-shaam-flame-glow
                    style={{ left: "26%", top: "65%" }}
                    className="absolute h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,228,140,0.62)_0%,rgba(242,140,40,0.22)_48%,transparent_75%)] opacity-55 mix-blend-screen will-change-transform md:hidden"
                  />
                  <div
                    data-shaam-flame-glow
                    style={{ left: "76%", top: "69%" }}
                    className="absolute h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,228,140,0.66)_0%,rgba(242,140,40,0.24)_48%,transparent_75%)] opacity-55 mix-blend-screen will-change-transform md:hidden"
                  />
                </div>

                {/* Scrims for AA text contrast */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-1/3 bg-gradient-to-b from-[#131F33]/55 to-transparent md:hidden"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[2] hidden bg-[linear-gradient(90deg,rgba(19,31,51,0.92)_0%,rgba(26,41,66,0.78)_36%,rgba(26,41,66,0.26)_54%,transparent_70%)] md:block"
                />

                {/* Question chip floating in the empty dusk sky */}
                <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex justify-end md:inset-x-auto md:top-10 md:right-8 md:left-[48%] motion-safe:md:top-28">
                  <div
                    data-shaam-question
                    className="max-w-xs rounded-xl rounded-br-xs border border-zari/55 bg-sindoor px-4 py-2.5 text-sm font-medium text-khadi shadow-[0_16px_36px_-10px_rgba(12,18,32,0.72)]"
                  >
                    <span>&ldquo;Aaj sabse zyada kya bika?&rdquo;</span>
                    <span className="font-devanagari mt-0.5 block text-xs text-khadi/90">
                      आज सबसे ज़्यादा क्या बिका?
                    </span>
                  </div>
                </div>
              </div>

              {/* Editorial copy: stacked below 4:5 photo on mobile, left column on desktop */}
              <div className="relative z-20 p-5 sm:p-8 md:mx-auto md:w-full md:max-w-6xl md:px-6 md:py-16 motion-safe:md:pt-28 motion-safe:md:pb-20">
                <div className="md:max-w-[43%]">
                  <span className="inline-flex items-center gap-2 rounded-full border border-zari/55 bg-[#1B2F4D]/95 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-haldi">
                    03 · Shaam ·{" "}
                    <span className="font-devanagari text-sm tracking-normal">शाम</span>
                  </span>
                  <h3 className="font-display mt-3 text-2xl font-semibold tracking-tight text-khadi sm:text-3xl lg:text-4xl">
                    Ask: &lsquo;Aaj sabse zyada kya bika?&rsquo; (what sold most today?)
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-khadi/90 sm:text-base sm:leading-7">
                    Evening diyas light one by one across the shopfront. Ask in
                    natural Hinglish without flipping through a single register.
                  </p>
                </div>
              </div>
            </article>

            {/* PANEL 4: RAAT (Night) */}
            <article
              data-ekdin-panel="raat"
              className="relative flex flex-col overflow-hidden rounded-3xl border border-zari/55 bg-[#111E33] text-khadi shadow-sm md:min-h-[580px] md:justify-center motion-safe:md:h-full motion-safe:md:min-h-0 motion-safe:md:w-1/4 motion-safe:md:shrink-0 motion-safe:md:rounded-none motion-safe:md:border-0 motion-safe:md:shadow-none"
            >
              {/* Photo stage: 4:5 crop on < 768px, full-panel background on >= 768px */}
              <div className="relative aspect-[4/5] w-full overflow-hidden md:absolute md:inset-0 md:aspect-auto">
                <div
                  data-ekdin-photo
                  className="relative -top-[10%] h-[120%] w-full will-change-transform"
                >
                  <Image
                    src="/landing/kirana-dusk.webp"
                    alt="Interior of a traditional kirana shop with dal jars and a brass scale on a wooden counter lit by one warm bulb"
                    fill
                    sizes="100vw"
                    quality={80}
                    loading="lazy"
                    placeholder="empty"
                    className="object-cover object-[68%_center] md:object-center"
                  />
                </div>

                <DayToNightTintOverlay phase="raat" />

                {/* Left night-indigo scrim over empty wall for AA legibility */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[2] hidden bg-[linear-gradient(90deg,rgba(13,25,43,0.95)_0%,rgba(16,31,54,0.86)_38%,rgba(16,31,54,0.28)_55%,transparent_72%)] md:block"
                />

              </div>

              {/* Editorial copy + Munshi answer card in the empty left third (desktop) / below photo (mobile) */}
              <div className="relative z-20 p-5 sm:p-8 md:mx-auto md:w-full md:max-w-6xl md:px-6 md:py-12 motion-safe:md:pt-26 motion-safe:md:pb-18">
                <div className="md:max-w-[43%]">
                  <span className="inline-flex items-center gap-2 rounded-full border border-zari/50 bg-[#1B2F4D] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-haldi">
                    04 · Raat ·{" "}
                    <span className="font-devanagari text-sm tracking-normal">रात</span>
                  </span>
                  <div className="flex items-end justify-between gap-3">
                    <h3 className="font-display mt-2.5 text-2xl font-semibold tracking-tight text-khadi sm:text-3xl">
                      Munshi answers, with the proof.
                    </h3>
                    <MunshiJi
                      pose="night"
                      alt="Munshi ji ties up the ledger for the night"
                      say="Aaj ka hisaab poora."
                      bubbleSide="left"
                      className="w-24 shrink-0 sm:w-28"
                    />
                  </div>
                  <p className="mt-2 text-sm leading-6 text-khadi/90">
                    Lamp lit, ledger tied for the night. Close your day with the
                    exact figure, a clean breakdown, and inspectable read-only
                    SQL.
                  </p>

                  {/* Munshi answer card: mini mor-teal bar chart + SQL chip */}
                  <div
                    data-raat-card
                    className="mt-4 rounded-2xl border border-zari/75 bg-ivory/95 p-3.5 text-ink shadow-[0_20px_48px_-16px_rgba(8,14,26,0.7)] backdrop-blur-sm sm:p-4"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-zari/35 pb-2">
                      <span className="text-xs font-semibold text-neel">
                        Sona Masoori Rice led today — ₹18,450 (24 bills)
                      </span>
                      <span className="shrink-0 rounded-full border border-mor/30 bg-mor/10 px-2 py-0.5 font-mono text-[10px] font-medium text-mor">
                        VERIFIED
                      </span>
                    </div>

                    {/* Mini mor-teal bar chart */}
                    <div className="mt-2.5 rounded-xl border border-zari/35 bg-khadi/60 p-2">
                      <svg
                        viewBox="0 0 280 96"
                        className="h-18 w-full"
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
                      className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-zari/45 bg-khadi px-2.5 py-1.5"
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

        {/* Bottom Kolam progress line floating over bottom edge (desktop pinned mode) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden pb-5 motion-safe:md:block">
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
