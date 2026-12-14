"use client";

import { useId, useRef } from "react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

export interface DiyaProps {
  className?: string;
  phase?: number;
  lit?: boolean;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES: Record<NonNullable<DiyaProps["size"]>, string> = {
  sm: "h-12 w-12",
  md: "h-16 w-16 sm:h-[72px] sm:w-[72px]",
  lg: "h-20 w-20 sm:h-24 sm:w-24",
};

export function Diya({
  className = "",
  phase = 0,
  lit = true,
  size = "md",
}: DiyaProps) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const haloId = `${uid}-diya-halo`;
  const bowlId = `${uid}-diya-bowl`;
  const rimId = `${uid}-diya-rim`;
  const outerFlameId = `${uid}-diya-flame-outer`;
  const innerFlameId = `${uid}-diya-flame-inner`;

  useGSAP(
    () => {
      if (!lit) {
        return;
      }

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        const speedA = 0.55 + (phase % 3) * 0.14;
        const speedB = 0.72 + ((phase + 1) % 3) * 0.16;
        const delayOffset = (phase % 5) * 0.19;

        const flameTl = gsap.timeline({
          repeat: -1,
          yoyo: true,
          delay: delayOffset,
          paused: true,
        });

        flameTl
          .to("[data-diya-flame]", {
            scaleX: 0.92,
            scaleY: 1.07,
            skewX: phase % 2 === 0 ? 3.5 : -3.5,
            rotation: phase % 2 === 0 ? -2.2 : 2.2,
            opacity: 0.92,
            transformOrigin: "50% 92%",
            duration: speedA,
            ease: "sine.inOut",
          })
          .to("[data-diya-flame]", {
            scaleX: 1.05,
            scaleY: 0.94,
            skewX: phase % 2 === 0 ? -2.8 : 2.8,
            rotation: phase % 2 === 0 ? 1.8 : -1.8,
            opacity: 1,
            transformOrigin: "50% 92%",
            duration: speedB,
            ease: "sine.inOut",
          });

        const glowTween = gsap.to("[data-diya-glow]", {
          scale: 1.12,
          opacity: 0.85,
          transformOrigin: "center center",
          duration: 1.2 + (phase % 3) * 0.25,
          delay: delayOffset,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          paused: true,
        });

        const st = ScrollTrigger.create({
          trigger: scopeRef.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            if (self.isActive) {
              flameTl.play();
              glowTween.play();
            } else {
              flameTl.pause();
              glowTween.pause();
            }
          },
        });

        if (st.isActive) {
          flameTl.play();
          glowTween.play();
        }
      });
    },
    { scope: scopeRef, dependencies: [lit, phase] },
  );

  return (
    <div
      ref={scopeRef}
      aria-hidden="true"
      className={`pointer-events-none inline-flex items-center justify-center select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      <svg viewBox="0 0 96 96" className="h-full w-full overflow-visible" fill="none">
        <defs>
          <radialGradient id={haloId} cx="50%" cy="38%" r="50%">
            <stop offset="0%" stopColor="#FFE99A" stopOpacity="0.62" />
            <stop offset="45%" stopColor="#F28C28" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#F28C28" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={bowlId} x1="18" y1="54" x2="78" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D67042" />
            <stop offset="42%" stopColor="#B54D28" />
            <stop offset="100%" stopColor="#722913" />
          </linearGradient>

          <linearGradient id={rimId} x1="20" y1="52" x2="76" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E68B5C" />
            <stop offset="50%" stopColor="#C85D32" />
            <stop offset="100%" stopColor="#8F381B" />
          </linearGradient>

          <linearGradient id={outerFlameId} x1="48" y1="14" x2="48" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE173" />
            <stop offset="45%" stopColor="#F28C28" />
            <stop offset="100%" stopColor="#B3261E" />
          </linearGradient>

          <linearGradient id={innerFlameId} x1="48" y1="26" x2="48" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFDF4" />
            <stop offset="65%" stopColor="#FFE27A" />
            <stop offset="100%" stopColor="#E3A018" />
          </linearGradient>
        </defs>

        {/* Ambient radial light + multi-layered flame (grouped so parents can ignite cleanly) */}
        {lit && (
          <g data-diya-ignition style={{ transformOrigin: "48px 46px" }}>
            <circle data-diya-glow cx="48" cy="37" r="36" fill={`url(#${haloId})`} />
            <g data-diya-flame>
              <path
                d="M48 15 C54.5 26.5, 58.5 35.5, 56 44 C54.2 49.6, 51.2 52, 48 52 C44.8 52, 41.8 49.6, 40 44 C37.5 35.5, 41.5 26.5, 48 15 Z"
                fill={`url(#${outerFlameId})`}
              />
              <path
                d="M48 25 C52 32.5, 54 38.5, 52.4 44.5 C51.2 48.2, 49.6 49.8, 48 49.8 C46.4 49.8, 44.8 48.2, 43.6 44.5 C42 38.5, 44 32.5, 48 25 Z"
                fill={`url(#${innerFlameId})`}
              />
              <ellipse cx="48" cy="43.5" rx="1.8" ry="3.8" fill="#FFFFFF" fillOpacity="0.92" />
            </g>
          </g>
        )}
        {/* Ground cast shadow */}
        <ellipse cx="48" cy="83" rx="22" ry="4.5" fill="#1F1A17" fillOpacity="0.28" />

        {/* Terracotta foot ring */}
        <path
          d="M35 76 C36 81.5, 60 81.5, 61 76 L58 72 H38 Z"
          fill="#6C2611"
          stroke="#4D190A"
          strokeWidth="0.9"
        />

        {/* Hand-thrown clay bowl */}
        <path
          d="M17 56 C18 69, 31 76.5, 48 76.5 C65 76.5, 78 69, 79 56 C71 61, 58 63, 48 63 C38 63, 25 61, 17 56 Z"
          fill={`url(#${bowlId})`}
          stroke="#6A2410"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Subtle clay highlight crescent on front left */}
        <path
          d="M23 61 C26 67.5, 34 72, 43 73"
          stroke="#F0A57D"
          strokeOpacity="0.45"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Decorative pressed clay ridge line */}
        <path
          d="M23 64.5 Q48 70.5 73 64.5"
          stroke="#722913"
          strokeOpacity="0.55"
          strokeWidth="1"
          strokeDasharray="2.5 2.5"
        />

        {/* Upper pinched lip rim */}
        <path
          d="M17 56 C25 50.5, 38 49.5, 48 47.5 C58 49.5, 71 50.5, 79 56 C71 60.5, 58 62.5, 48 62.5 C38 62.5, 25 60.5, 17 56 Z"
          fill={`url(#${rimId})`}
          stroke="#752A14"
          strokeWidth="1.1"
        />

        {/* Ghee / sesame oil pool */}
        <ellipse cx="48" cy="56" rx="22" ry="4.8" fill="#5A280F" />
        <ellipse cx="48" cy="55.6" rx="19.5" ry="3.6" fill="#A65A1A" fillOpacity="0.78" />
        <path
          d="M35 55.3 Q48 58 61 55.3"
          stroke="#FFE285"
          strokeOpacity="0.55"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Cotton wick (batti) resting on front pinched notch */}
        <path
          d="M48 56 C48 52.5, 47.5 49, 48 46.5"
          stroke="#F6EFE3"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="48" cy="46.5" r="1.4" fill="#B3261E" />
      </svg>
    </div>
  );
}
