"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { Diya, Rangoli } from "@/components/bharat";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { Toran } from "./Toran";

export function FinalCta() {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        gsap.fromTo(
          "[data-final-parallax]",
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

        gsap.from("[data-final-cta]", {
          y: 20,
          opacity: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: {
            trigger: scopeRef.current,
            start: "top 92%",
            once: true,
            refreshPriority: 2,
          },
        });
      });
    },
    { scope: scopeRef },
  );

  return (
    <section
      ref={scopeRef}
      className="relative overflow-hidden bg-khadi pb-16 sm:pb-24"
    >
      {/* Full-bleed festive marigold flatlay background with subtle parallax & center khadi scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          data-final-parallax
          className="relative -top-[10%] h-[120%] w-full will-change-transform"
        >
          <Image
            src="/landing/marigold-flatlay.webp"
            alt=""
            fill
            sizes="100vw"
            quality={80}
            loading="lazy"
            placeholder="empty"
            className="object-cover object-center"
          />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_64%_at_50%_54%,rgba(246,239,227,0.62)_0%,rgba(246,239,227,0.38)_48%,transparent_76%)]" />
      </div>

      <Toran compact className="relative z-20 -mt-1" />

      <div className="relative z-10 mx-auto flex min-h-[420px] max-w-4xl items-center justify-center px-4 pt-8 text-center sm:min-h-[540px] sm:px-6 sm:pt-12">
        {/* Large Rangoli drawing itself and filling ring-by-ring in the empty cream centre */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <Rangoli size="xl" mode="scroll" className="opacity-90" />
        </div>

        {/* Soft khadi radial veil so centered text keeps crisp AA contrast over mandala */}
        <div className="relative z-10 max-w-xl rounded-[2.5rem] bg-[radial-gradient(ellipse_at_center,rgba(246,239,227,0.95)_0%,rgba(246,239,227,0.88)_58%,rgba(246,239,227,0.35)_85%,transparent_100%)] px-4 py-8 sm:px-10 sm:py-10">
          <h2
            data-final-cta
            className="font-display text-3xl font-semibold tracking-tight text-neel sm:text-5xl"
          >
            Hisaab-kitaab, bina sar-dard.
          </h2>
          <p
            data-final-cta
            className="font-devanagari mt-2.5 text-xl text-sindoor sm:text-2xl"
          >
            हिसाब-किताब, बिना सर-दर्द।
          </p>
          <p
            data-final-cta
            className="mx-auto mt-4 max-w-md text-sm leading-6 text-ink sm:text-base sm:leading-7"
          >
            Upload your first CSV or Excel sheet—or test with our built-in retail
            warehouse—in under two minutes.
          </p>

          <div
            data-final-cta
            className="mt-7 flex items-center justify-center gap-3 sm:gap-5"
          >
            <Diya phase={1} size="sm" />
            <Link
              href="/signup"
              className="btn-sindoor inline-flex items-center justify-center rounded-xl px-6 py-3.5 text-sm font-medium"
            >
              Start free · 50 questions
            </Link>
            <Diya phase={3} size="sm" />
          </div>

          <div data-final-cta className="mt-3">
            <Link
              href="/login"
              className="link-haldi px-2 py-2 text-sm font-medium text-ink"
            >
              Sign in to your ledger
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
