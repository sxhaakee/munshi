"use client";

import { useId, useRef } from "react";
import { DrawSVGPlugin, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

export interface RangoliProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  mode?: "intro" | "scroll" | "static";
  onDrawComplete?: () => void;
}

const SIZE_CLASSES: Record<NonNullable<RangoliProps["size"]>, string> = {
  sm: "h-28 w-28 sm:h-32 sm:w-32",
  md: "h-48 w-48 sm:h-56 sm:w-56",
  lg: "h-72 w-72 sm:h-96 sm:w-96",
  xl: "h-[330px] w-[330px] sm:h-[460px] sm:w-[460px] md:h-[540px] md:w-[540px]",
};

const EIGHT_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const SIXTEEN_ANGLES = Array.from({ length: 16 }, (_, idx) => idx * 22.5);

export function Rangoli({
  className = "",
  size = "md",
  mode = "scroll",
  onDrawComplete,
}: RangoliProps) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const sindoorGrad = `${uid}-rangoli-sindoor`;
  const marigoldGrad = `${uid}-rangoli-marigold`;
  const morGrad = `${uid}-rangoli-mor`;

  useGSAP(
    () => {
      if (mode === "static") {
        onDrawComplete?.();
        return;
      }

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        onDrawComplete?.();
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void DrawSVGPlugin;
        void ScrollTrigger;

        const isIntro = mode === "intro";
        const strokeDur = isIntro ? 0.28 : 0.7;
        const fillDur = isIntro ? 0.2 : 0.45;

        gsap.set("[data-rangoli-stroke]", { drawSVG: "0%" });
        gsap.set("[data-rangoli-ring]", { opacity: 0, scale: 0.9, transformOrigin: "center center" });

        const tl = gsap.timeline({
          onComplete: () => onDrawComplete?.(),
          ...(isIntro
            ? {}
            : {
                scrollTrigger: {
                  trigger: scopeRef.current,
                  start: "top 90%",
                  once: true,
                  refreshPriority: 2,
                },
              }),
        });

        tl.to("[data-rangoli-stroke]", {
          drawSVG: "100%",
          duration: strokeDur,
          stagger: isIntro ? 0.01 : 0.03,
          ease: "ink",
        })
          .to(
            "[data-rangoli-ring='1']",
            { opacity: 1, scale: 1, duration: fillDur, ease: "expo.out" },
            isIntro ? "-=0.06" : "-=0.25",
          )
          .to(
            "[data-rangoli-ring='2']",
            { opacity: 1, scale: 1, duration: fillDur, ease: "expo.out" },
            isIntro ? "-=0.14" : "-=0.3",
          )
          .to(
            "[data-rangoli-ring='3']",
            { opacity: 1, scale: 1, duration: fillDur, ease: "expo.out" },
            isIntro ? "-=0.14" : "-=0.3",
          )
          .to(
            "[data-rangoli-ring='4']",
            { opacity: 1, scale: 1, duration: fillDur, ease: "expo.out" },
            isIntro ? "-=0.14" : "-=0.3",
          );
      });
    },
    { scope: scopeRef, dependencies: [mode] },
  );

  return (
    <div
      ref={scopeRef}
      aria-hidden="true"
      className={`pointer-events-none inline-flex items-center justify-center select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      <svg viewBox="0 0 240 240" className="h-full w-full" fill="none">
        <defs>
          <radialGradient id={sindoorGrad} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D63B32" />
            <stop offset="100%" stopColor="#9C211A" />
          </radialGradient>
          <linearGradient id={marigoldGrad} x1="120" y1="54" x2="120" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F28C28" />
            <stop offset="100%" stopColor="#E3A018" />
          </linearGradient>
          <linearGradient id={morGrad} x1="120" y1="22" x2="120" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#168787" />
            <stop offset="100%" stopColor="#0B5555" />
          </linearGradient>
        </defs>

        {/* Ring 4 (outer): 16 rice-flour scallops & haldi dots */}
        <g data-rangoli-ring="4">
          <circle cx="120" cy="120" r="106" fill="#FFFDF9" fillOpacity="0.32" />
          {SIXTEEN_ANGLES.map((deg) => (
            <g key={deg} transform={`rotate(${deg} 120 120)`}>
              <path
                d="M120 12 C126 19, 126 26, 120 31 C114 26, 114 19, 120 12 Z"
                fill={deg % 45 === 0 ? "#E3A018" : "#F28C28"}
                fillOpacity="0.88"
              />
              <circle cx="120" cy="7.5" r="2.2" fill="#FFFDF9" />
            </g>
          ))}
        </g>

        {/* Ring 3: 8 alternating mor-teal & sindoor geometric lotus arches */}
        <g data-rangoli-ring="3">
          {EIGHT_ANGLES.map((deg, idx) => (
            <g key={deg} transform={`rotate(${deg} 120 120)`}>
              <path
                d="M120 26 C133 39, 138 55, 120 72 C102 55, 107 39, 120 26 Z"
                fill={idx % 2 === 0 ? `url(#${morGrad})` : `url(#${sindoorGrad})`}
              />
              <circle cx="120" cy="48" r="3" fill="#FFFDF9" />
            </g>
          ))}
        </g>

        {/* Ring 2: 8 marigold & haldi petals */}
        <g data-rangoli-ring="2">
          {EIGHT_ANGLES.map((deg) => (
            <g key={deg} transform={`rotate(${deg + 22.5} 120 120)`}>
              <path
                d="M120 52 C131 66, 132 82, 120 96 C108 82, 109 66, 120 52 Z"
                fill={`url(#${marigoldGrad})`}
              />
              <path
                d="M120 62 C125 71, 125 81, 120 90 C115 81, 115 71, 120 62 Z"
                fill="#FFFDF9"
                fillOpacity="0.4"
              />
            </g>
          ))}
        </g>

        {/* Ring 1 (core): 8 sindoor petals & central haldi bindu */}
        <g data-rangoli-ring="1">
          <circle cx="120" cy="120" r="32" fill="#FFFDF9" />
          {EIGHT_ANGLES.map((deg) => (
            <g key={deg} transform={`rotate(${deg} 120 120)`}>
              <path
                d="M120 84 C126 95, 126 105, 120 112 C114 105, 114 95, 120 84 Z"
                fill="#B3261E"
              />
            </g>
          ))}
          <circle cx="120" cy="120" r="10" fill="#E3A018" />
          <circle cx="120" cy="120" r="4.5" fill="#B3261E" />
        </g>

        {/* Chalk / DrawSVG guide strokes */}
        <circle
          data-rangoli-stroke
          cx="120"
          cy="120"
          r="108"
          stroke="#FFFDF9"
          strokeOpacity="0.85"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <circle
          data-rangoli-stroke
          cx="120"
          cy="120"
          r="80"
          stroke="#C9A227"
          strokeWidth="1.3"
        />
        <circle
          data-rangoli-stroke
          cx="120"
          cy="120"
          r="49"
          stroke="#FFFDF9"
          strokeWidth="1.4"
        />
        <circle
          data-rangoli-stroke
          cx="120"
          cy="120"
          r="28"
          stroke="#B3261E"
          strokeWidth="1.3"
        />
        {EIGHT_ANGLES.map((deg) => (
          <g key={`stroke-${deg}`} transform={`rotate(${deg} 120 120)`}>
            <path
              data-rangoli-stroke
              d="M120 26 C133 39, 138 55, 120 72 C102 55, 107 39, 120 26 Z"
              stroke="#FFFDF9"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              data-rangoli-stroke
              d="M120 52 C131 66, 132 82, 120 96 C108 82, 109 66, 120 52 Z"
              transform="rotate(22.5 120 120)"
              stroke="#C9A227"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
