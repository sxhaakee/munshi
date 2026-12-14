"use client";

import { useRef } from "react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { BlockPrintBorder } from "./BlockPrintBorder";

const SEGMENTS = [
  {
    title: "Kirana & retail",
    subtitle: "Daily SKU sales, city totals & festive peaks",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9l1.5-5h15L21 9" />
        <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
        <path d="M5 12v8h14v-8" />
        <path d="M10 20v-5h4v5" />
      </svg>
    ),
  },
  {
    title: "D2C brands",
    subtitle: "Returns, repeat orders & channel margins",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
        <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
      </svg>
    ),
  },
  {
    title: "Distributors",
    subtitle: "Regional stock, credit aging & dispatch",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="6" width="13" height="10" rx="1.5" />
        <path d="M15 9h4l3 3v4h-7V9z" />
        <circle cx="6.5" cy="18" r="2" />
        <circle cx="18.5" cy="18" r="2" />
      </svg>
    ),
  },
  {
    title: "CAs & accountants",
    subtitle: "Audit-ready SQL & clean client ledgers",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 3v18M12 8h4M12 12h4M12 16h3" />
      </svg>
    ),
  },
];

export function BuiltForStrip() {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        gsap.from("[data-built-item]", {
          y: 20,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: {
            trigger: scopeRef.current,
            start: "top 86%",
            once: true,
          },
        });
      });
    },
    { scope: scopeRef },
  );

  return (
    <section ref={scopeRef} className="bg-khadi-deep/70">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neel">
            Built for Indian commerce
          </p>
          <span className="hidden h-px flex-1 bg-zari/45 sm:block" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SEGMENTS.map((segment) => (
            <div
              key={segment.title}
              data-built-item
              className="flex items-start gap-3.5 rounded-xl border border-zari/45 bg-ivory/90 p-4"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zari/40 bg-khadi text-sindoor">
                {segment.icon}
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-neel">
                  {segment.title}
                </h2>
                <p className="mt-0.5 text-xs leading-5 text-ink-soft">
                  {segment.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <BlockPrintBorder tone="light" />
    </section>
  );
}
