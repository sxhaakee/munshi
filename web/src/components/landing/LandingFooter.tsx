"use client";

import Image from "next/image";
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
        gsap.fromTo(
          "[data-footer-rooftops-parallax]",
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-footer-rooftops]",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
              refreshPriority: 1,
            },
          },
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
      {/* Mangalore terracotta roof-tile roofline divider above the coastal rooftops photo */}
      <MangaloreTiles tone="dusk" />

      {/* Full-width Mangalore coastal rooftops & palms photo band fading into indigo footer body */}
      <div
        data-footer-rooftops
        className="relative h-36 w-full overflow-hidden sm:h-64 md:h-[45vh] md:min-h-[300px] md:max-h-[460px]"
      >
        <div
          data-footer-rooftops-parallax
          className="relative -top-[10%] h-[120%] w-full will-change-transform"
        >
          <Image
            src="/landing/mangalore-rooftops.webp"
            alt="Golden dusk over Mangalore terracotta tiled rooftops, coconut palms, and the Arabian Sea"
            fill
            sizes="100vw"
            quality={80}
            loading="lazy"
            placeholder="empty"
            className="object-cover object-[center_60%]"
          />
        </div>

        {/* Soft top dusk transition beneath the MangaloreTiles divider */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#23395B]/70 to-transparent"
        />

        {/* Smooth fade into the indigo footer body */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#23395B] via-[#23395B]/65 via-[34%] to-transparent"
        />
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

          <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-khadi/15 pt-6 text-xs text-khadi/80 sm:flex-row sm:items-center">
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
