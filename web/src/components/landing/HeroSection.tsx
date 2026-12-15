"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger, SplitText, gsap, useGSAP } from "@/lib/gsap";
import { Toran } from "./Toran";
import { DynamicAmbientLayer } from "./BelowFoldIslands";

/**
 * Hero v3: the illustrated scene of Munshi ji at his shop is the stage.
 * A "cover box" keeps the painting's aspect ratio while covering the hero, so live overlays
 * (lamp flame, chai steam, phone glow, the answer card) stay pinned to the right spots
 * of the painting at every screen size.
 */
const IMG = { w: 1672, h: 941, focusX: 0.62, focusXNarrow: 0.7 };
// overlay anchors, as fractions of the painting
const LAMP = { x: 0.4575, y: 0.64 };
const CHAI = { x: 0.681, y: 0.705 };
const PHONE = { x: 0.815, y: 0.705 };


function useCoverBox(ref: React.RefObject<HTMLElement | null>) {
  const [box, setBox] = useState({ w: 0, h: 0, x: 0, y: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width: cw, height: ch } = entry.contentRect;
      const scale = Math.max(cw / IMG.w, ch / IMG.h);
      const w = IMG.w * scale;
      const h = IMG.h * scale;
      // keep the character in view when cropping: bias horizontal crop toward focusX
      const focus = cw / ch < 1.5 ? IMG.focusXNarrow : IMG.focusX;
      const x = Math.min(0, Math.max(cw - w, cw / 2 - w * focus));
      setBox({ w, h, x, y: (ch - h) / 2 });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return box;
}

function Steam() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 70" className="h-full w-full overflow-visible">
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          data-steam
          d={`M${14 + i * 6} 68 C ${8 + i * 6} 52, ${22 + i * 6} 44, ${14 + i * 6} 30 S ${20 + i * 6} 10, ${15 + i * 6} 2`}
          fill="none"
          stroke="rgba(255,250,240,0.75)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

export function HeroSection() {
  const scopeRef = useRef<HTMLElement>(null);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const box = useCoverBox(stageWrapRef);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        const split = SplitText.create("[data-hero-title]", { type: "lines", mask: "lines" });

        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.fromTo("[data-stage]", { scale: 1.07 }, { scale: 1, duration: 2.4 }, 0)
          .from("[data-hero-eyebrow]", { y: 14, opacity: 0, duration: 0.5 }, 0.05)
          .from(split.lines, { yPercent: 105, duration: 0.8, stagger: 0.08 }, 0.1)
          .from("[data-hero-fade]", { y: 16, opacity: 0, duration: 0.6, stagger: 0.07 }, 0.3)
          .from("[data-flame]", { opacity: 0, scale: 0.4, duration: 0.6 }, 0.5)
          .from("[data-phone-glow]", { opacity: 0, duration: 0.6 }, 1.0);

        // living details: lamp flicker, rising steam, phone pulse
        gsap.to("[data-flame]", {
          opacity: () => gsap.utils.random(0.55, 0.95),
          scale: () => gsap.utils.random(0.9, 1.12),
          duration: () => gsap.utils.random(0.12, 0.3),
          repeat: -1,
          repeatRefresh: true,
          ease: "sine.inOut",
          delay: 1.1,
        });
        gsap.utils.toArray<SVGPathElement>("[data-steam]").forEach((p, i) => {
          gsap.fromTo(
            p,
            { drawSVG: "0% 0%", y: 6 },
            {
              drawSVG: "0% 100%",
              y: -6,
              duration: 2.4,
              repeat: -1,
              delay: i * 0.8,
              ease: "sine.out",
              keyframes: { opacity: [0, 0.9, 0] },
            },
          );
        });
        gsap.to("[data-phone-glow]", { opacity: 0.55, duration: 1.4, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.6 });

        // scroll: the painting drifts, the copy lifts away
        gsap.to("[data-stage-drift]", {
          yPercent: 6,
          ease: "none",
          scrollTrigger: { trigger: scopeRef.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-copy]", {
          y: -40,
          opacity: 0.2,
          ease: "none",
          scrollTrigger: { trigger: scopeRef.current, start: "center center", end: "bottom top", scrub: true },
        });

        return () => split.revert();
      });
    },
    { scope: scopeRef },
  );

  const at = (p: { x: number; y: number }) => ({ left: `${p.x * 100}%`, top: `${p.y * 100}%` });

  return (
    <section ref={scopeRef} className="relative overflow-hidden bg-[#E9CDA2]">
      {/* marigold petals fall only over the hero, never across the rest of the page */}
      <DynamicAmbientLayer />
      {/* ---------- the painting (stage) ---------- */}
      <div
        ref={stageWrapRef}
        className="relative mt-0 h-[86vw] max-h-[74vh] w-full overflow-hidden lg:absolute lg:inset-0 lg:h-auto lg:max-h-none"
      >
        <div data-stage-drift className="absolute inset-0 will-change-transform">
          <div
            data-stage
            className="absolute origin-[62%_60%]"
            style={{ width: box.w || "100%", height: box.h || "100%", left: box.x, top: box.y }}
          >
            <Image
              src="/landing/v3/hero.webp"
              alt="Munshi ji, an elderly shop accountant, writes in his red bahi-khata at dusk beside a brass lamp, a glass of chai and a glowing phone"
              fill
              priority
              sizes="100vw"
              quality={85}
              className="object-cover"
            />

            {/* lamp flame glow */}
            <div aria-hidden="true" className="absolute -translate-x-1/2 -translate-y-1/2" style={at(LAMP)}>
              <div
                data-flame
                className="h-[9vw] max-h-40 w-[9vw] max-w-40 rounded-full bg-[radial-gradient(circle,rgba(255,214,120,0.85)_0%,rgba(255,170,60,0.35)_35%,transparent_70%)] mix-blend-screen"
              />
            </div>

            {/* chai steam */}
            <div aria-hidden="true" className="absolute h-[5.5vw] w-[3vw] -translate-x-1/2 -translate-y-full" style={at(CHAI)}>
              <Steam />
            </div>

            {/* phone glow */}
            <div aria-hidden="true" className="absolute -translate-x-1/2 -translate-y-1/2" style={at(PHONE)}>
              <div
                data-phone-glow
                className="h-[7vw] max-h-32 w-[7vw] max-w-32 rounded-full bg-[radial-gradient(circle,rgba(170,235,225,0.75)_0%,rgba(15,110,110,0.25)_40%,transparent_70%)] mix-blend-screen"
              />
            </div>

          </div>
        </div>

        {/* soft left wash so copy stays crisp on the wall (desktop) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(240,214,170,0.55)_0%,rgba(240,214,170,0.25)_32%,transparent_50%)] lg:block"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#E9CDA2] to-transparent lg:hidden" />
      </div>

      <Toran className="pointer-events-none absolute inset-x-0 top-[92px] z-20 hidden lg:block" />

      {/* ---------- copy ---------- */}
      <div className="relative z-10 mx-auto flex max-w-6xl px-5 pb-14 pt-2 sm:px-6 lg:min-h-[100svh] lg:items-center lg:pb-16 lg:pt-48">
        <div data-hero-copy className="max-w-xl lg:max-w-[34rem]">
          <span
            data-hero-eyebrow
            className="stamp items-center gap-2"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-haldi" /> AI data analyst for Indian businesses
          </span>
          <h1
            data-hero-title
            className="mt-5 font-display text-[2.6rem] font-semibold leading-[1.04] tracking-tight text-neel sm:text-6xl lg:text-[4.2rem]"
          >
            Your munshi, now answers back.
          </h1>
          <p data-hero-fade className="font-devanagari mt-3 text-2xl text-sindoor sm:text-3xl">
            हिसाब अब सवाल से।
          </p>
          <p data-hero-fade className="mt-5 max-w-md text-base leading-7 text-ink sm:text-lg sm:leading-8">
            Upload your sales sheet and ask in English, Hindi or Hinglish. Munshi ji gives you the number, the chart and
            the SQL behind it, and never shows your customers&apos; personal data to the AI.
          </p>
          <div data-hero-fade className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/signup"
              className="btn-sindoor inline-flex items-center rounded-[2px] px-6 py-3.5 text-sm font-medium"
            >
              Start free · 50 questions
            </Link>
            <a href="#how-it-works" className="link-haldi px-1 py-2 text-sm font-medium text-ink">
              See how it works →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
