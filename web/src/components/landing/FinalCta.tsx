"use client";

import Link from "next/link";
import { useRef } from "react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { Toran } from "./Toran";

export function FinalCta() {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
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
          },
        });
      });
    },
    { scope: scopeRef },
  );

  return (
    <section
      ref={scopeRef}
      className="relative overflow-hidden bg-khadi pb-20 sm:pb-24"
    >
      <Toran compact className="-mt-1" />

      <div className="mx-auto max-w-4xl px-4 pt-8 text-center sm:px-6 sm:pt-12">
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
          className="mx-auto mt-4 max-w-xl text-base leading-7 text-ink-soft"
        >
          Upload your first CSV or Excel sheet—or test with our built-in retail
          warehouse—in under two minutes.
        </p>

        <div
          data-final-cta
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            href="/signup"
            className="btn-sindoor inline-flex items-center justify-center rounded-xl px-6 py-3.5 text-sm font-medium"
          >
            Start free · 50 questions
          </Link>
          <Link
            href="/login"
            className="link-haldi px-2 py-2 text-sm font-medium text-ink"
          >
            Sign in to your ledger
          </Link>
        </div>
      </div>
    </section>
  );
}
