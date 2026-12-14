"use client";

import Link from "next/link";
import { useRef } from "react";
import { Diya, Jharokha, Patang } from "@/components/bharat";
import { MotionPathPlugin, ScrollTrigger, SplitText, gsap, useGSAP } from "@/lib/gsap";
import { BahiKhataScene } from "./BahiKhataScene";
import { Toran } from "./Toran";

const BRAND_SCRIPTS = [
  { text: "Munshi", lang: "en", fontClass: "font-display" },
  { text: "मुंशी", lang: "hi", fontClass: "font-devanagari" },
  { text: "ಮುನ್ಷಿ", lang: "kn", fontClass: "font-kannada" },
  { text: "முன்ஷி", lang: "ta", fontClass: "font-tamil" },
  { text: "মুন্সি", lang: "bn", fontClass: "font-bengali" },
] as const;

const DIYA_INDICES = [0, 1, 2, 3, 4];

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
        void MotionPathPlugin;
        void ScrollTrigger;

        let split: SplitText | null = null;
        if (headlineRef.current) {
          split = SplitText.create(headlineRef.current, {
            type: "lines",
            mask: "lines",
          });
          gsap.from(split.lines, {
            yPercent: 100,
            opacity: 0,
            duration: 0.62,
            stagger: { amount: 0.14 },
            ease: "expo.out",
          });
        }

        gsap.from("[data-hero-fade]", {
          y: 14,
          opacity: 0,
          duration: 0.52,
          stagger: 0.04,
          delay: 0.04,
          ease: "expo.out",
        });

        // Multilingual brand cycler every ~2.2s with mask + y + opacity crossfade
        const scriptWords = gsap.utils.toArray<HTMLElement>("[data-brand-word]");
        let cycleTl: gsap.core.Timeline | null = null;
        if (scriptWords.length > 1) {
          gsap.set(scriptWords, { opacity: 0, yPercent: 100 });
          gsap.set(scriptWords[0], { opacity: 1, yPercent: 0 });

          cycleTl = gsap.timeline({ repeat: -1 });
          scriptWords.forEach((word, idx) => {
            const nextWord = scriptWords[(idx + 1) % scriptWords.length];
            const holdEnd = idx * 2.2 + 1.75;
            cycleTl!
              .to(
                word,
                {
                  yPercent: -120,
                  opacity: 0,
                  duration: 0.24,
                  ease: "power2.in",
                },
                holdEnd,
              )
              .fromTo(
                nextWord,
                { yPercent: 120, opacity: 0 },
                {
                  yPercent: 0,
                  opacity: 1,
                  duration: 0.28,
                  ease: "expo.out",
                  immediateRender: false,
                },
                holdEnd + 0.16,
              );
          });
        }

        // Two Patang kites drifting smoothly along MotionPaths high on the right
        const patangTl = gsap.timeline({ repeat: -1 });
        patangTl
          .to(
            "[data-patang-1]",
            {
              duration: 12,
              ease: "none",
              motionPath: {
                path: [
                  { x: 0, y: 0 },
                  { x: 22, y: -14 },
                  { x: 36, y: 4 },
                  { x: 14, y: 14 },
                  { x: 0, y: 0 },
                ],
                curviness: 1.5,
              },
            },
            0,
          )
          .to(
            "[data-patang-1]",
            {
              rotation: 6,
              duration: 3,
              repeat: 3,
              yoyo: true,
              ease: "sine.inOut",
            },
            0,
          )
          .to(
            "[data-patang-2]",
            {
              duration: 14,
              ease: "none",
              motionPath: {
                path: [
                  { x: 0, y: 0 },
                  { x: -20, y: 10 },
                  { x: -32, y: -8 },
                  { x: -12, y: -16 },
                  { x: 0, y: 0 },
                ],
                curviness: 1.5,
              },
            },
            0,
          )
          .to(
            "[data-patang-2]",
            {
              rotation: -5,
              duration: 3.5,
              repeat: 3,
              yoyo: true,
              ease: "sine.inOut",
            },
            0,
          );

        ScrollTrigger.create({
          trigger: scopeRef.current,
          start: "top bottom",
          end: "bottom top",
          onEnter: () => {
            cycleTl?.play();
            patangTl.play();
          },
          onLeave: () => {
            cycleTl?.pause();
            patangTl.pause();
          },
          onEnterBack: () => {
            cycleTl?.play();
            patangTl.play();
          },
          onLeaveBack: () => {
            cycleTl?.pause();
            patangTl.pause();
          },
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
          cycleTl?.kill();
          patangTl.kill();
          cleanupMagnet?.();
        };
      });
    },
    { scope: scopeRef },
  );

  return (
    <section
      ref={scopeRef}
      className="relative overflow-x-clip bg-[linear-gradient(180deg,#FBE2AF_0%,#F6BF70_38%,#EE964B_62%,#425478_84%,#23395B_100%)] lg:bg-[linear-gradient(132deg,#FCE5B5_0%,#F7C374_30%,#EB9148_54%,#3F5275_78%,#23395B_100%)]"
    >
      {/* Warm saffron-khadi readability wash behind left editorial column */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_96%_54%_at_50%_24%,rgba(252,246,235,0.92)_0%,rgba(250,236,210,0.82)_60%,transparent_100%)] lg:bg-[radial-gradient(ellipse_54%_78%_at_22%_50%,rgba(252,246,235,0.94)_0%,rgba(250,236,210,0.84)_52%,transparent_100%)]"
      />

      {/* Marigold & mango-leaf toran across the top of the hero */}
      <Toran className="relative z-20 -mt-1" />

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-4 pt-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:pt-8">
        {/* Left editorial column */}
        <div className="relative z-20 lg:col-span-6">
          <div
            data-hero-fade
            className="inline-flex items-center gap-2 rounded-full border border-zari/60 bg-ivory px-3.5 py-1 text-xs font-medium text-neel shadow-2xs"
          >
            <span className="h-2 w-2 rounded-full bg-marigold" aria-hidden="true" />
            <span>AI data analyst for Indian businesses</span>
          </div>

          {/* Multilingual brand cycler */}
          <div
            data-hero-fade
            className="mt-4 flex flex-wrap items-baseline gap-3"
          >
            <span className="sr-only">
              Munshi (मुंशी · ಮುನ್ಷಿ · முன்ஷி · মুন্সি)
            </span>
            <span
              aria-hidden="true"
              className="inline-grid h-10 overflow-hidden align-baseline"
            >
              {BRAND_SCRIPTS.map((script, idx) => (
                <span
                  key={script.text}
                  data-brand-word
                  lang={script.lang}
                  className={`col-start-1 row-start-1 inline-flex items-center text-2xl leading-10 font-semibold text-sindoor sm:text-[1.75rem] ${script.fontClass} ${
                    idx === 0 ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {script.text}
                </span>
              ))}
            </span>
            <span
              aria-hidden="true"
              className="text-xs font-medium tracking-wide text-ink-soft"
            >
              Munshi · मुंशी · ಮುನ್ಷಿ · முன்ஷி · মুন্সি
            </span>
          </div>

          <h1
            ref={headlineRef}
            className="font-display mt-2 text-4xl leading-[1.08] font-semibold tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]"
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
            className="mt-4 max-w-xl text-base leading-7 text-ink sm:text-lg sm:leading-8"
          >
            Upload your sales sheet. Ask in plain English, Hindi or Hinglish.
            Get the number, the chart and the SQL, with your customers&apos; personal
            data never shown to the AI.
          </p>

          <div
            data-hero-fade
            className="mt-7 flex flex-wrap items-center gap-5"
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
            className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-zari/45 pt-4 text-xs font-medium text-ink-soft"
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

        {/* Right dusk sky + two Patang kites + Jharokha-framed BahiKhataScene */}
        <div className="relative z-10 pt-14 sm:pt-16 lg:col-span-6 lg:pt-16">
          {/* Two Patang kites drifting high on the right sky without overlapping hero text */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-2 left-4 flex items-start justify-end gap-8 sm:right-6 sm:gap-12"
          >
            <div data-patang-2 className="mt-3 w-12 opacity-90 sm:w-14 will-change-transform">
              <Patang variant="mor" flip />
            </div>
            <div data-patang-1 className="-mt-1 w-14 sm:w-16 will-change-transform">
              <Patang variant="sindoor" />
            </div>
          </div>

          <Jharokha>
            <BahiKhataScene />
          </Jharokha>
        </div>
      </div>

      {/* Dusk terrace parapet with 5 flickering diyas along the bottom edge */}
      <div className="relative z-10 mt-10 bg-gradient-to-b from-[#23395B]/45 to-[#1B2D49]/95 pt-3 pb-3 sm:mt-14 sm:pt-4">
        <div className="mx-auto flex max-w-5xl items-end justify-between px-3 sm:justify-around sm:px-6">
          {DIYA_INDICES.map((phase) => (
            <Diya key={phase} phase={phase} size="sm" className="sm:h-16 sm:w-16" />
          ))}
        </div>
      </div>
    </section>
  );
}
