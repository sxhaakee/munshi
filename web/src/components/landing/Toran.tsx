"use client";

import { useRef } from "react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

interface ToranProps {
  className?: string;
  compact?: boolean;
}

const GARLAND_SLOTS = [
  { x: 60, drop: 26, kind: "leaf" as const },
  { x: 115, drop: 38, kind: "marigold" as const },
  { x: 170, drop: 44, kind: "leaf" as const },
  { x: 225, drop: 48, kind: "marigold" as const },
  { x: 280, drop: 46, kind: "leaf" as const },
  { x: 335, drop: 40, kind: "marigold" as const },
  { x: 390, drop: 28, kind: "leaf" as const },
  { x: 450, drop: 28, kind: "leaf" as const },
  { x: 505, drop: 40, kind: "marigold" as const },
  { x: 560, drop: 46, kind: "leaf" as const },
  { x: 615, drop: 48, kind: "marigold" as const },
  { x: 670, drop: 44, kind: "leaf" as const },
  { x: 725, drop: 38, kind: "marigold" as const },
  { x: 780, drop: 26, kind: "leaf" as const },
  { x: 840, drop: 28, kind: "leaf" as const },
  { x: 895, drop: 40, kind: "marigold" as const },
  { x: 950, drop: 46, kind: "leaf" as const },
  { x: 1005, drop: 48, kind: "marigold" as const },
  { x: 1060, drop: 44, kind: "leaf" as const },
  { x: 1115, drop: 36, kind: "marigold" as const },
  { x: 1165, drop: 24, kind: "leaf" as const },
];

export function Toran({ className = "", compact = false }: ToranProps) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        const swayTween = gsap.to("[data-toran-pendulum]", {
          rotation: (idx: number) => (idx % 2 === 0 ? 3.2 : -2.8),
          transformOrigin: "top center",
          duration: (idx: number) => 6 + (idx % 3) * 0.8,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          stagger: { each: 0.15, from: "random" },
          paused: true,
        });

        const st = ScrollTrigger.create({
          trigger: scopeRef.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            if (self.isActive) {
              swayTween.play();
            } else {
              swayTween.pause();
            }
          },
        });

        if (st.isActive) {
          swayTween.play();
        }
      });
    },
    { scope: scopeRef },
  );

  return (
    <div
      ref={scopeRef}
      aria-hidden="true"
      className={`pointer-events-none w-full overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox="0 0 1220 96"
        preserveAspectRatio="xMidYMin slice"
        className={`w-full ${compact ? "h-14 sm:h-16" : "h-16 sm:h-20"}`}
        fill="none"
      >
        {/* Three draped zari threads */}
        <path
          d="M0 8 Q210 52 420 8 Q630 52 840 8 Q1030 52 1220 8"
          stroke="#C9A227"
          strokeWidth="1.6"
        />
        <path
          d="M0 10 Q210 54 420 10 Q630 54 840 10 Q1030 54 1220 10"
          stroke="#B3261E"
          strokeWidth="0.7"
          strokeOpacity="0.45"
        />

        {/* Mango leaves and marigold blossoms */}
        {GARLAND_SLOTS.map((slot, index) => (
          <g
            key={slot.x}
            data-toran-pendulum
            transform={`translate(${slot.x}, ${slot.drop - 18})`}
          >
            {slot.kind === "leaf" ? (
              <g>
                {/* Zari tie */}
                <circle cx="0" cy="0" r="2.2" fill="#C9A227" />
                {/* Mango leaf */}
                <path
                  d="M0 2 C-6 11 -7 25 0 36 C7 25 6 11 0 2 Z"
                  fill={index % 2 === 0 ? "#0F6E6E" : "#1B5E4A"}
                  stroke="#0B4747"
                  strokeWidth="0.7"
                />
                {/* Leaf midrib */}
                <path
                  d="M0 5 L0 32"
                  stroke="#EDE2CF"
                  strokeWidth="0.8"
                  strokeOpacity="0.55"
                />
              </g>
            ) : (
              <g>
                {/* Stem */}
                <line x1="0" y1="-2" x2="0" y2="8" stroke="#0F6E6E" strokeWidth="1.2" />
                {/* Outer marigold petals */}
                <circle cx="0" cy="18" r="11.5" fill="#F28C28" />
                <circle
                  cx="0"
                  cy="18"
                  r="10.2"
                  fill="none"
                  stroke="#B3261E"
                  strokeWidth="1.5"
                  strokeDasharray="2.2 2.4"
                  strokeOpacity="0.35"
                />
                {/* Inner haldi petals */}
                <circle cx="0" cy="18" r="7.2" fill="#E3A018" />
                <circle cx="0" cy="18" r="3" fill="#B3261E" fillOpacity="0.72" />
                {/* Small hanging bell bud */}
                <circle cx="0" cy="32" r="2.1" fill="#C9A227" />
              </g>
            )}
          </g>
        ))}

        {/* Knot rosettes at the drape peaks */}
        {[420, 840].map((peakX) => (
          <g key={peakX} transform={`translate(${peakX}, 10)`}>
            <circle cx="0" cy="0" r="6" fill="#B3261E" stroke="#C9A227" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="2.3" fill="#E3A018" />
          </g>
        ))}
      </svg>
    </div>
  );
}
