"use client";

import { useId, useRef } from "react";
import { MotionPathPlugin, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

export interface ChaiGlassProps {
  className?: string;
}

export function ChaiGlass({ className = "" }: ChaiGlassProps) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const chaiGradId = `${uid}-chai-liquid`;
  const glassGradId = `${uid}-chai-glass`;
  const steamPathA = `${uid}-steam-a`;
  const steamPathB = `${uid}-steam-b`;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void MotionPathPlugin;
        void ScrollTrigger;

        const tl = gsap.timeline({ repeat: -1, paused: true });
        tl.fromTo(
          "[data-chai-wisp='1']",
          { opacity: 0, scale: 0.8 },
          {
            opacity: 0.72,
            scale: 1,
            duration: 2.8,
            ease: "sine.inOut",
            motionPath: {
              path: `#${steamPathA}`,
              align: `#${steamPathA}`,
              alignOrigin: [0.5, 0.5],
            },
          },
          0,
        )
          .to("[data-chai-wisp='1']", { opacity: 0, duration: 0.8, ease: "sine.in" }, 2.0)
          .fromTo(
            "[data-chai-wisp='2']",
            { opacity: 0, scale: 0.75 },
            {
              opacity: 0.62,
              scale: 1,
              duration: 3.1,
              ease: "sine.inOut",
              motionPath: {
                path: `#${steamPathB}`,
                align: `#${steamPathB}`,
                alignOrigin: [0.5, 0.5],
              },
            },
            0.9,
          )
          .to("[data-chai-wisp='2']", { opacity: 0, duration: 0.8, ease: "sine.in" }, 3.2);

        const st = ScrollTrigger.create({
          trigger: scopeRef.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            if (self.isActive) {
              tl.play();
            } else {
              tl.pause();
            }
          },
        });

        if (st.isActive) {
          tl.play();
        }
      });
    },
    { scope: scopeRef },
  );

  return (
    <div
      ref={scopeRef}
      aria-hidden="true"
      className={`pointer-events-none inline-block select-none ${className}`}
    >
      <svg viewBox="0 0 110 140" className="h-full w-full overflow-visible" fill="none">
        <defs>
          <linearGradient id={chaiGradId} x1="34" y1="62" x2="76" y2="116" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D69458" />
            <stop offset="35%" stopColor="#B6682E" />
            <stop offset="100%" stopColor="#7C3B14" />
          </linearGradient>
          <linearGradient id={glassGradId} x1="28" y1="54" x2="82" y2="122" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#DDE8ED" stopOpacity="0.35" />
          </linearGradient>
        </defs>

        {/* Hidden MotionPaths for subtle steam curls */}
        <path id={steamPathA} d="M48 48 C42 36, 56 26, 46 12 C42 6, 44 2, 48 0" fill="none" stroke="none" />
        <path id={steamPathB} d="M63 48 C70 36, 55 24, 65 12 C68 6, 65 2, 61 0" fill="none" stroke="none" />

        {/* Curling steam wisps (static final arcs visible under reduced motion) */}
        <path
          data-chai-wisp="1"
          d="M0 10 C-4 5, 4 2, 0 -6"
          transform="translate(47, 28)"
          stroke="#FFFDF9"
          strokeOpacity="0.62"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          data-chai-wisp="2"
          d="M0 10 C4 4, -4 0, 1 -7"
          transform="translate(62, 24)"
          stroke="#FFFDF9"
          strokeOpacity="0.52"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Table shadow */}
        <ellipse cx="55" cy="126" rx="26" ry="4.5" fill="#1F1A17" fillOpacity="0.2" />

        {/* Tapering cutting-chai glass outer silhouette */}
        <path
          d="M29 54 H81 L74 118 C73.5 122, 69 124, 55 124 C41 124, 36.5 122, 36 118 Z"
          fill={`url(#${glassGradId})`}
          stroke="#D7E2E7"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />

        {/* Masala chai liquid */}
        <path
          d="M32 66 H78 L72.5 113 C72 115.5, 67 117, 55 117 C43 117, 38 115.5, 37.5 113 Z"
          fill={`url(#${chaiGradId})`}
        />

        {/* Creamy chai surface meniscus */}
        <ellipse cx="55" cy="66" rx="23" ry="3.8" fill="#E7B37F" />
        <ellipse cx="55" cy="66" rx="17" ry="2.2" fill="#F2CE9F" fillOpacity="0.6" />

        {/* Classic fluted glass vertical ribs */}
        {[40, 48, 55, 62, 70].map((rx) => (
          <line
            key={rx}
            x1={rx}
            y1="72"
            x2={55 + (rx - 55) * 0.82}
            y2="115"
            stroke="#FFFDF9"
            strokeOpacity="0.38"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        ))}

        {/* Thick glass base & top rim highlight */}
        <path
          d="M36.8 116 H73.2 L72.5 120.5 C72 122.5, 67 123.5, 55 123.5 C43 123.5, 38 122.5, 37.5 120.5 Z"
          fill="#EBF2F5"
          fillOpacity="0.65"
        />
        <ellipse cx="55" cy="54" rx="26" ry="3.6" stroke="#FFFDF9" strokeOpacity="0.85" strokeWidth="1.2" />
      </svg>
    </div>
  );
}
