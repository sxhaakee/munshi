"use client";

import Link from "next/link";
import { useRef } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { MangaloreTiles } from "@/components/bharat";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

export function LandingFooter() {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        // the big watermark drifts sideways as the footer scrolls into view (scroll-linked, never idle)
        gsap.fromTo(
          "[data-footer-watermark]",
          { xPercent: 8 },
          {
            xPercent: -8,
            ease: "none",
            scrollTrigger: { trigger: scopeRef.current, start: "top bottom", end: "bottom bottom", scrub: 0.6 },
          },
        );
        gsap.from("[data-footer-reveal]", {
          y: 24,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: scopeRef.current, start: "top 85%", once: true },
        });
      });
    },
    { scope: scopeRef },
  );

  return (
    <footer
      ref={scopeRef}
      className="relative overflow-hidden bg-[linear-gradient(180deg,#23395B_0%,#192B47_54%,#0F1B30_100%)] text-khadi"
    >
      {/* Mangalore terracotta roof-tile divider */}
      <MangaloreTiles tone="dusk" />

      {/* oversized watermark, inked faintly into the night-blue page */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-10 select-none overflow-hidden sm:top-6">
        <p
          data-footer-watermark
          className="font-devanagari whitespace-nowrap text-center text-[34vw] leading-none text-khadi/[0.07] sm:text-[22vw]"
        >
          मुंशी · हिसाब
        </p>
      </div>

      {/* Indigo-to-night footer body with thin Arabian Sea horizon accent */}
      <div className="relative z-10 bg-[linear-gradient(180deg,#23395B_0%,#192B47_58%,#0F1B30_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[76px] bg-gradient-to-b from-[#13223B]/80 to-[#091222]"
        >
          <div className="h-px w-full bg-gradient-to-r from-transparent via-haldi/45 to-transparent" />
          <div className="mx-auto mt-2.5 h-px w-1/3 bg-gradient-to-r from-transparent via-khadi/20 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-24 pb-12 sm:px-6 sm:pt-32">
          <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
            <div data-footer-reveal>
              <BrandLogo href="/" variant="dark" />
              <p className="mt-3 max-w-md text-sm text-khadi/85">
                AI data analyst for Indian businesses. Read-only, PII-masked, inspectable SQL.
              </p>
            </div>

            <nav
              data-footer-reveal
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-khadi/90"
            >
              <a href="#how-it-works" className="transition-colors hover:text-haldi">
                How it works
              </a>
              <a href="#trust" className="transition-colors hover:text-haldi">
                Trust
              </a>
              <a href="#pricing" className="transition-colors hover:text-haldi">
                Pricing
              </a>
              <Link href="/blog" className="transition-colors hover:text-haldi">
                Blog
              </Link>
              <Link href="/login" className="transition-colors hover:text-haldi">
                Sign in
              </Link>
              <Link href="/signup" className="font-medium text-haldi hover:underline">
                Start free
              </Link>
            </nav>
          </div>

          <div data-footer-reveal className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-khadi/15 pt-6 text-xs text-khadi/80 sm:flex-row sm:items-center">
            <span>© 2026 Munshi · Trustworthy AI bookkeeper for Indian businesses</span>
            <span>
              Made in India by{" "}
              <a
                href="https://shakeebportfolio.vercel.app"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-haldi hover:underline"
              >
                Mohammed Shakeeb
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
