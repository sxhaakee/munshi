"use client";

import Image from "next/image";
import { useRef } from "react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

export function StorySection() {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;

        gsap.fromTo(
          "[data-story-parallax]",
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: scopeRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );

        gsap.from("[data-story-item]", {
          y: 18,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: {
            trigger: "[data-story-copy]",
            start: "top 90%",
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
      aria-label="Heritage and trust"
      className="relative overflow-hidden bg-khadi"
    >
      <div className="relative md:min-h-[540px] lg:min-h-[600px]">
        {/* Full-bleed photo on desktop; stacked 3:2 frame above copy on mobile */}
        <div className="relative aspect-[3/2] w-full overflow-hidden md:absolute md:inset-0 md:aspect-auto">
          <div
            data-story-parallax
            className="relative -top-[10%] h-[120%] w-full will-change-transform"
          >
            <Image
              src="/landing/bahi-khata-desk.jpg"
              alt="A red cloth bahi-khata ledger tied with cotton string on a teak desk beside a brass inkpot, nib pen, and marigold petals"
              fill
              sizes="100vw"
              quality={80}
              loading="lazy"
              placeholder="empty"
              className="object-cover object-[28%_center] md:object-center"
            />
          </div>

          {/* Subtle khadi gradient scrim on the right side for desktop text legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-transparent from-[36%] via-khadi/82 via-[56%] to-khadi/95 md:block"
          />
        </div>

        {/* Editorial copy: stacked below image on mobile, placed in calm right space on desktop */}
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 md:flex md:min-h-[540px] md:items-center md:justify-end md:py-16 lg:min-h-[600px]">
          <div data-story-copy className="max-w-lg md:w-1/2 md:pl-8 lg:pl-12">
            <p
              data-story-item
              className="text-xs font-semibold uppercase tracking-[0.16em] text-sindoor"
            >
              <span className="font-devanagari text-sm tracking-normal">
                सौ साल का भरोसा
              </span>{" "}
              · A hundred years of trust
            </p>

            <h2
              data-story-item
              className="font-display mt-3 text-3xl font-semibold tracking-tight text-neel sm:text-4xl"
            >
              Your business already trusts a ledger.
            </h2>

            <p
              data-story-item
              className="mt-4 text-base leading-7 text-ink sm:text-lg sm:leading-8"
            >
              For generations, Indian shops kept every rupee in a red bahi-khata.
              Munshi keeps that trust: read-only, private, every step written
              down. It just lets you ask it questions.
            </p>

            <div
              data-story-item
              className="mt-6 h-0.5 w-14 rounded-full bg-zari"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
