"use client";

import { useRef } from "react";
import { Rangoli } from "@/components/bharat";
import { DrawSVGPlugin, gsap, useGSAP } from "@/lib/gsap";

const INTRO_STORAGE_KEY = "munshi_v2_intro_seen";

export function IntroCurtain() {
  const curtainRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const curtain = curtainRef.current;
      if (!curtain) {
        return;
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      try {
        if (window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1") {
          return;
        }
        window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
      } catch {
        // Proceed once if sessionStorage is unavailable.
      }

      void DrawSVGPlugin;

      gsap.set(curtain, { display: "flex", opacity: 1 });
      gsap.set("[data-rangoli-stroke]", { drawSVG: "0%" });
      gsap.set("[data-rangoli-ring]", {
        opacity: 0,
        scale: 0.88,
        transformOrigin: "center center",
      });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(curtain, { display: "none" });
        },
      });

      // Total sequence completes in ~0.92s (<= 1.0s max)
      tl.to("[data-rangoli-stroke]", {
        drawSVG: "100%",
        duration: 0.28,
        stagger: 0.008,
        ease: "ink",
      })
        .to(
          "[data-rangoli-ring]",
          {
            opacity: 1,
            scale: 1,
            duration: 0.22,
            stagger: 0.03,
            ease: "expo.out",
          },
          "-=0.14",
        )
        .to(
          "[data-curtain-rangoli]",
          {
            opacity: 0,
            scale: 0.92,
            duration: 0.16,
            ease: "power2.in",
          },
          "+=0.04",
        )
        .to(
          "[data-curtain-left]",
          {
            xPercent: -102,
            duration: 0.4,
            ease: "power3.inOut",
          },
          "-=0.06",
        )
        .to(
          "[data-curtain-right]",
          {
            xPercent: 102,
            duration: 0.4,
            ease: "power3.inOut",
          },
          "<",
        );

      return () => {
        tl.kill();
      };
    },
    { scope: curtainRef },
  );

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 hidden items-center justify-center overflow-hidden select-none"
    >
      {/* Left khadi door */}
      <div
        data-curtain-left
        className="relative h-full w-1/2 border-r border-zari/65 bg-khadi shadow-[4px_0_24px_rgba(31,26,23,0.12)] will-change-transform"
      >
        <div className="absolute inset-y-0 right-3 w-px bg-sindoor/25" />
      </div>

      {/* Right khadi door */}
      <div
        data-curtain-right
        className="relative h-full w-1/2 border-l border-zari/65 bg-khadi shadow-[-4px_0_24px_rgba(31,26,23,0.12)] will-change-transform"
      >
        <div className="absolute inset-y-0 left-3 w-px bg-sindoor/25" />
      </div>

      {/* Centered Rangoli greeting */}
      <div
        data-curtain-rangoli
        className="absolute inset-0 flex flex-col items-center justify-center gap-3 will-change-transform"
      >
        <Rangoli size="sm" mode="static" />
        <span className="font-devanagari text-lg tracking-wide text-sindoor">
          शुभ लाभ
        </span>
      </div>
    </div>
  );
}
