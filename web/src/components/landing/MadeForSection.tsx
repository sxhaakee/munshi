"use client";

import { useRef } from "react";
import { TruckArtSign } from "@/components/bharat";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { MunshiJi } from "./MunshiJi";

const SEGMENTS = [
  {
    title: "Kirana & retail",
    subtitle: "Daily SKU sales, city totals & festive peaks",
    badge: "01 · Dukaan",
    accent: "sindoor" as const,
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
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
    badge: "02 · Direct",
    accent: "mor" as const,
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
        <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
      </svg>
    ),
  },
  {
    title: "Distributors",
    subtitle: "Regional stock, credit aging & dispatch",
    badge: "03 · Mandi",
    accent: "marigold" as const,
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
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
    badge: "04 · Khata",
    accent: "neel" as const,
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 3v18M12 8h4M12 12h4M12 16h3" />
      </svg>
    ),
  },
];

export function MadeForSection() {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        gsap.from("[data-made-for-sign]", {
          y: 22,
          opacity: 0,
          rotation: (idx: number) => (idx % 2 === 0 ? -2.2 : 2.2),
          transformOrigin: "50% 6px",
          duration: 0.72,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: {
            trigger: scopeRef.current,
            start: "top 88%",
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
      aria-label="Made for Indian commerce"
      className="bg-khadi-deep/45 py-12 sm:py-16"
    >
      <div className="mx-auto grid max-w-6xl items-end gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,15rem)_1fr] lg:gap-12">
        <div className="flex justify-center pt-12 sm:pt-16 lg:pt-20">
          <MunshiJi
            pose="namaste"
            alt="Munshi ji greets you with a namaste"
            say="Namaste! Main hoon aapka Munshi."
            parallax={0.1}
            className="w-24 sm:w-40 lg:w-48"
          />
        </div>

        <div>
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Made for</p>
              <h2 data-motion="heading" className="font-display mt-1 text-2xl font-semibold tracking-tight text-neel sm:text-3xl">
                From neighbourhood kirana to multi-city distribution.
              </h2>
            </div>
            <p className="text-xs text-ink-soft">
              <span className="hint-hover">Hover</span>
              <span className="hint-tap">Tap</span> any signboard to give it a nudge.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {SEGMENTS.map((segment) => (
              <div key={segment.title} data-made-for-sign>
                <TruckArtSign
                  title={segment.title}
                  subtitle={segment.subtitle}
                  badge={segment.badge}
                  accent={segment.accent}
                  icon={segment.icon}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
