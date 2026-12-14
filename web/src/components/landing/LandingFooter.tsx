"use client";

import Link from "next/link";
import { useRef } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { MangaloreTiles, Palms } from "@/components/bharat";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

export function LandingFooter() {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        const triggerConfig = {
          trigger: scopeRef.current,
          start: "top bottom",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          refreshPriority: 1,
        };

        gsap.fromTo(
          "[data-palm-layer='back']",
          { y: 12 },
          { y: -8, ease: "none", scrollTrigger: triggerConfig },
        );
        gsap.fromTo(
          "[data-palm-layer='mid']",
          { y: 18 },
          { y: -14, ease: "none", scrollTrigger: triggerConfig },
        );
        gsap.fromTo(
          "[data-palm-layer='front']",
          { y: 24 },
          { y: -20, ease: "none", scrollTrigger: triggerConfig },
        );
      });
    },
    { scope: scopeRef },
  );

  return (
    <footer
      ref={scopeRef}
      className="relative overflow-hidden bg-[linear-gradient(180deg,#23395B_0%,#192B47_54%,#0F1B30_100%)] text-khadi"
    >
      {/* Mangalore terracotta roof-tile roofline along the top edge */}
      <MangaloreTiles tone="dusk" />

      {/* Coastal Arabian Sea thin horizon line and twilight water band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[76px] bg-gradient-to-b from-[#13223B]/80 to-[#091222]"
      >
        <div className="h-px w-full bg-gradient-to-r from-transparent via-haldi/45 to-transparent" />
        <div className="mx-auto mt-2.5 h-px w-1/3 bg-gradient-to-r from-transparent via-khadi/20 to-transparent" />
      </div>

      {/* Coconut palm silhouettes with slow scroll parallax */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 -left-10 z-0 w-48 opacity-75 sm:left-2 sm:w-60"
      >
        <Palms variant="cluster" className="w-full" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 bottom-12 z-0 hidden w-44 -scale-x-100 opacity-65 sm:block sm:right-2 sm:w-56"
      >
        <Palms variant="coastal" className="w-full" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <BrandLogo href="/" variant="dark" />
            <p className="mt-3 max-w-md text-sm text-khadi/85">
              AI data analyst for Indian businesses. Read-only, PII-masked, inspectable SQL.
            </p>
          </div>

          <nav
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
            <Link href="/login" className="transition-colors hover:text-haldi">
              Sign in
            </Link>
            <Link href="/signup" className="font-medium text-haldi hover:underline">
              Start free
            </Link>
          </nav>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-khadi/15 pt-6 text-xs text-khadi/80 sm:flex-row sm:items-center">
          <span>Munshi · Trustworthy AI Bookkeeper</span>
          <span>Made in Mangaluru, India</span>
        </div>
      </div>
    </footer>
  );
}
