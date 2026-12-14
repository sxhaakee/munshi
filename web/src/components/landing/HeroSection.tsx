"use client";

import Link from "next/link";
import { useRef } from "react";
import { SplitText, gsap, useGSAP } from "@/lib/gsap";
import { BahiKhataScene } from "./BahiKhataScene";
import { Toran } from "./Toran";

export function HeroSection() {
  const scopeRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from("[data-hero-fade]", {
          opacity: 0,
          duration: 0.35,
          stagger: 0.03,
          ease: "power2.out",
        });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let split: SplitText | null = null;
        if (headlineRef.current) {
          split = SplitText.create(headlineRef.current, {
            type: "lines",
            mask: "lines",
          });
          gsap.from(split.lines, {
            yPercent: 100,
            opacity: 0,
            duration: 0.65,
            stagger: { amount: 0.16 },
            ease: "expo.out",
          });
        }

        gsap.from("[data-hero-fade]", {
          y: 14,
          opacity: 0,
          duration: 0.55,
          stagger: 0.04,
          delay: 0.05,
          ease: "expo.out",
        });

        // Subtle magnetic pull on primary CTA for fine-pointer devices
        const cta = ctaRef.current;
        let cleanupMagnet: (() => void) | undefined;
        if (cta && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          const xTo = gsap.quickTo(cta, "x", { duration: 0.35, ease: "power3.out" });
          const yTo = gsap.quickTo(cta, "y", { duration: 0.35, ease: "power3.out" });

          const onMove = (event: PointerEvent) => {
            const rect = cta.getBoundingClientRect();
            const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
            const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
            xTo(relX * 6);
            yTo(relY * 4);
          };
          const onLeave = () => {
            xTo(0);
            yTo(0);
          };

          cta.addEventListener("pointermove", onMove);
          cta.addEventListener("pointerleave", onLeave);
          cleanupMagnet = () => {
            cta.removeEventListener("pointermove", onMove);
            cta.removeEventListener("pointerleave", onLeave);
          };
        }

        return () => {
          split?.revert();
          cleanupMagnet?.();
        };
      });
    },
    { scope: scopeRef },
  );

  return (
    <section
      ref={scopeRef}
      className="relative overflow-x-clip bg-khadi pb-16 sm:pb-24"
    >
      {/* Marigold & mango-leaf toran across the top of the hero */}
      <Toran className="-mt-1" />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-6 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:pt-10">
        {/* Left editorial column */}
        <div className="relative z-10 lg:col-span-6">
          <div
            data-hero-fade
            className="inline-flex items-center gap-2 rounded-full border border-zari/60 bg-ivory px-3.5 py-1 text-xs font-medium text-neel shadow-2xs"
          >
            <span className="h-2 w-2 rounded-full bg-marigold" aria-hidden="true" />
            <span>AI data analyst for Indian businesses</span>
          </div>

          <h1
            ref={headlineRef}
            className="font-display mt-5 text-4xl leading-[1.08] font-semibold tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]"
          >
            Your munshi, now answers back.
          </h1>

          <p
            data-hero-fade
            className="font-devanagari mt-3 text-xl text-sindoor sm:text-2xl"
          >
            हिसाब अब सवाल से।
          </p>

          <p
            data-hero-fade
            className="mt-5 max-w-xl text-base leading-7 text-ink-soft sm:text-lg sm:leading-8"
          >
            Upload your sales sheet. Ask in plain English, Hindi or Hinglish.
            Get the number, the chart and the SQL, with your customers&apos; personal
            data never shown to the AI.
          </p>

          <div
            data-hero-fade
            className="mt-8 flex flex-wrap items-center gap-5"
          >
            <Link
              ref={ctaRef}
              href="/signup"
              className="btn-sindoor inline-flex items-center justify-center rounded-xl px-6 py-3.5 text-sm font-medium will-change-transform"
            >
              Start free · 50 questions
            </Link>

            <a
              href="#how-it-works"
              className="link-haldi inline-flex items-center gap-1.5 py-2 text-sm font-medium text-ink"
            >
              <span>See how it works</span>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
          </div>

          <div
            data-hero-fade
            className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-zari/35 pt-5 text-xs text-ink-soft"
          >
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-mor" />
              CSV &amp; Excel ready
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-mor" />
              Read-only DuckDB engine
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-mor" />
              Zero PII sent to model
            </span>
          </div>
        </div>

        {/* Right bahi-khata ledger animation scene */}
        <div className="lg:col-span-6">
          <BahiKhataScene />
        </div>
      </div>
    </section>
  );
}
