"use client";

import { useRef } from "react";
import { DrawSVGPlugin, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

interface KolamPathProps {
  className?: string;
  strokeColor?: string;
  dotColor?: string;
  animateOnScroll?: boolean;
}

const PULLI_DOTS: Array<[number, number]> = [
  [30, 24],
  [70, 24],
  [110, 24],
  [150, 24],
  [190, 24],
  [230, 24],
  [270, 24],
  [310, 24],
  [50, 42],
  [90, 42],
  [130, 42],
  [170, 42],
  [210, 42],
  [250, 42],
  [290, 42],
];

export function KolamPath({
  className = "",
  strokeColor = "#C9A227",
  dotColor = "#E3A018",
  animateOnScroll = true,
}: KolamPathProps) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!animateOnScroll) {
        return;
      }
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void DrawSVGPlugin;
        void ScrollTrigger;
        gsap.from("[data-kolam-line]", {
          drawSVG: "0%",
          duration: 1.35,
          ease: "ink",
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
    <div ref={scopeRef} aria-hidden="true" className={`w-full overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 340 66"
        className="mx-auto block h-11 w-full max-w-md"
        fill="none"
      >
        {/* Pulli dots */}
        {PULLI_DOTS.map(([cx, cy]) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="1.8"
            fill={dotColor}
            fillOpacity="0.85"
          />
        ))}

        {/* Continuous single-line kolam loop weaving around dots */}
        <path
          data-kolam-line
          d="M 14 33
             C 14 14, 46 14, 50 33
             C 54 52, 86 52, 90 33
             C 94 14, 126 14, 130 33
             C 134 52, 166 52, 170 33
             C 174 14, 206 14, 210 33
             C 214 52, 246 52, 250 33
             C 254 14, 286 14, 290 33
             C 294 52, 326 52, 326 33
             C 326 14, 294 14, 290 33
             C 286 52, 254 52, 250 33
             C 246 14, 214 14, 210 33
             C 206 52, 174 52, 170 33
             C 166 14, 134 14, 130 33
             C 126 52, 94 52, 90 33
             C 86 14, 54 14, 50 33
             C 46 52, 14 52, 14 33 Z"
          stroke={strokeColor}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
