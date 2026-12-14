"use client";

import type { ReactNode } from "react";
import { useId, useRef } from "react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

export interface JharokhaProps {
  children?: ReactNode;
  className?: string;
}

const JAALI_ROWS = [0, 1, 2, 3, 4, 5, 6];

export function Jharokha({ children, className = "" }: JharokhaProps) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const sandstoneId = `${uid}-sandstone`;
  const stoneDeepId = `${uid}-sandstone-deep`;
  const archGlowId = `${uid}-arch-glow`;
  const shaftId = `${uid}-light-shaft`;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        const shaftTl = gsap.to("[data-jharokha-shaft]", {
          x: 10,
          opacity: 0.72,
          duration: 5.5,
          stagger: 0.8,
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
              shaftTl.play();
            } else {
              shaftTl.pause();
            }
          },
        });

        if (st.isActive) {
          shaftTl.play();
        }
      });
    },
    { scope: scopeRef },
  );

  return (
    <div
      ref={scopeRef}
      className={`relative mx-auto w-full max-w-[580px] ${className}`}
    >
      {/* Warm architectural drop shadow behind the stone jharokha */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-6 bottom-2 rounded-3xl bg-[#1C273D]/35 blur-2xl"
      />

      {/* Carved Rajasthani sandstone frame */}
      <div className="relative overflow-hidden rounded-t-[2rem] rounded-b-2xl border border-[#8E6536]/65 bg-gradient-to-b from-[#E5C99F] via-[#D8B584] to-[#BE915B] p-2 shadow-[0_24px_56px_-18px_rgba(20,25,40,0.48),inset_0_1px_0_rgba(255,248,225,0.65)] sm:p-3">
        {/* Top carved chhajja (overhanging eave) & lotus finial */}
        <svg
          aria-hidden="true"
          viewBox="0 0 540 94"
          className="pointer-events-none relative z-20 -mt-1 mb-1 block h-auto w-full"
          fill="none"
        >
          <defs>
            <linearGradient id={sandstoneId} x1="0" y1="0" x2="540" y2="94" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F0DBBA" />
              <stop offset="50%" stopColor="#D7B17D" />
              <stop offset="100%" stopColor="#B5864F" />
            </linearGradient>
            <linearGradient id={stoneDeepId} x1="0" y1="20" x2="0" y2="94" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C99E67" />
              <stop offset="100%" stopColor="#7C5329" />
            </linearGradient>
            <radialGradient id={archGlowId} cx="50%" cy="65%" r="55%">
              <stop offset="0%" stopColor="#FFE6A8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#23395B" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Crown brass lotus-bud finial */}
          <path d="M270 3 C274 9, 276 14, 270 19 C264 14, 266 9, 270 3 Z" fill="#E3A018" stroke="#7A520B" strokeWidth="0.9" />
          <ellipse cx="270" cy="20.5" rx="11" ry="3.2" fill="#C9A227" stroke="#7A520B" strokeWidth="0.9" />

          {/* Sloped chhajja eave */}
          <path
            d="M12 36 L44 22 H496 L528 36 Z"
            fill={`url(#${sandstoneId})`}
            stroke="#7C5329"
            strokeWidth="1.3"
          />
          <path d="M18 35 H522" stroke="#FFF4DC" strokeOpacity="0.55" strokeWidth="1" />

          {/* Scalloped eave brackets (todha) */}
          <path
            d="M26 36 H514 V44 C500 44, 494 49, 482 49 C470 49, 464 44, 452 44 C440 44, 434 49, 422 49 C410 49, 404 44, 392 44 C380 44, 374 49, 362 49 C350 49, 344 44, 332 44 C320 44, 314 49, 302 49 C290 49, 284 44, 270 44 C256 44, 250 49, 238 49 C226 49, 220 44, 208 44 C196 44, 190 49, 178 49 C166 49, 160 44, 148 44 C136 44, 130 49, 118 49 C106 49, 100 44, 88 44 C76 44, 70 49, 58 49 C46 49, 40 44, 26 44 Z"
            fill={`url(#${stoneDeepId})`}
            stroke="#66421E"
            strokeWidth="1"
          />

          {/* Spandrel backdrop & carved cusped Rajasthani arch */}
          <path
            d="M34 49 H506 V94 H448 C436 74, 412 65, 386 67 C368 58, 344 59, 326 65 C307 54, 285 52, 270 45 C255 52, 233 54, 214 65 C196 59, 172 58, 154 67 C128 65, 104 74, 92 94 H34 Z"
            fill={`url(#${sandstoneId})`}
            stroke="#7C5329"
            strokeWidth="1.2"
          />

          {/* Gold zari hairline tracing the cusped arch */}
          <path
            d="M92 94 C104 74, 128 65, 154 67 C172 58, 196 59, 214 65 C233 54, 255 52, 270 45 C285 52, 307 54, 326 65 C344 59, 368 58, 386 67 C412 65, 436 74, 448 94"
            stroke="#C9A227"
            strokeWidth="1.6"
          />

          {/* Carved rosette medallions in upper spandrels */}
          {[76, 464].map((rx) => (
            <g key={rx} transform={`translate(${rx}, 69)`}>
              <circle cx="0" cy="0" r="10" fill="#B8874E" stroke="#7C5329" strokeWidth="1" />
              <circle cx="0" cy="0" r="6" fill="#E9CFA6" stroke="#C9A227" strokeWidth="0.8" />
              <circle cx="0" cy="0" r="2.2" fill="#B3261E" fillOpacity="0.8" />
            </g>
          ))}

          <ellipse cx="270" cy="88" rx="165" ry="28" fill={`url(#${archGlowId})`} />
        </svg>

        {/* Main recessed window bay with flanking jaali side panels */}
        <div className="relative flex items-stretch gap-1.5 sm:gap-2.5">
          {/* Left jaali lattice panel & fluted pillar */}
          <JaaliSidePanel side="left" uid={uid} />

          {/* Warm interior window alcove holding BahiKhataScene */}
          <div className="relative min-w-0 flex-1 overflow-hidden rounded-xl border border-[#8E6536]/55 bg-gradient-to-b from-[#F5E7CE] via-[#F6EFE3] to-[#ECE0CA] px-2 py-2.5 shadow-[inset_0_4px_16px_rgba(74,47,19,0.16)] sm:px-3 sm:py-3">
            {/* Soft drifting sunlight / dusk-lamp shafts coming through the jaali */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 320"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            >
              <defs>
                <linearGradient id={shaftId} x1="0%" y1="0%" x2="100%" y2="85%">
                  <stop offset="0%" stopColor="#FFE69E" stopOpacity="0.34" />
                  <stop offset="60%" stopColor="#F8C76A" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#F6EFE3" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon
                data-jharokha-shaft
                points="0,12 72,0 248,320 130,320"
                fill={`url(#${shaftId})`}
              />
              <polygon
                data-jharokha-shaft
                points="28,110 92,95 280,320 198,320"
                fill={`url(#${shaftId})`}
              />
            </svg>

            <div className="relative z-20">{children}</div>
          </div>

          {/* Right jaali lattice panel & fluted pillar */}
          <JaaliSidePanel side="right" uid={uid} />
        </div>

        {/* Carved sandstone sill (base ledge) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 540 34"
          className="pointer-events-none relative z-20 mt-1.5 block h-auto w-full"
          fill="none"
        >
          <rect
            x="16"
            y="2"
            width="508"
            height="10"
            rx="2"
            fill="#E8CEA4"
            stroke="#7C5329"
            strokeWidth="1.2"
          />
          <rect
            x="28"
            y="12"
            width="484"
            height="18"
            rx="3"
            fill="#BA8B53"
            stroke="#66421E"
            strokeWidth="1.2"
          />
          {[68, 136, 204, 270, 336, 404, 472].map((cx) => (
            <rect
              key={cx}
              x={cx - 18}
              y="15.5"
              width="36"
              height="11"
              rx="2"
              fill="#D4AC77"
              stroke="#7C5329"
              strokeWidth="0.9"
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

function JaaliSidePanel({ side, uid }: { side: "left" | "right"; uid: string }) {
  const glowId = `${uid}-jaali-glow-${side}`;

  return (
    <div
      aria-hidden="true"
      className="relative hidden w-6 shrink-0 overflow-hidden rounded-lg border border-[#7C5329]/55 bg-[#2B3D5E] shadow-[inset_0_2px_8px_rgba(18,22,38,0.45)] sm:block sm:w-7"
    >
      <svg
        viewBox="0 0 36 280"
        preserveAspectRatio="none"
        className="h-full w-full"
        fill="none"
      >
        <defs>
          <linearGradient id={glowId} x1="0" y1="0" x2="0" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5BD6A" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#E3A018" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#23395B" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Warm dusk glow behind pierced jaali holes */}
        <rect x="0" y="0" width="36" height="280" fill={`url(#${glowId})`} />

        {/* Carved sandstone frame & lattice cutouts */}
        {JAALI_ROWS.map((row) => {
          const y = 8 + row * 38;
          return (
            <g key={row}>
              <rect
                x="4"
                y={y}
                width="28"
                height="32"
                rx="4"
                fill="none"
                stroke="#DFBE8E"
                strokeWidth="3"
              />
              {/* 8-point geometric star lattice */}
              <path
                d={`M18 ${y + 3} L22 ${y + 12} L31 ${y + 16} L22 ${y + 20} L18 ${y + 29} L14 ${y + 20} L5 ${y + 16} L14 ${y + 12} Z`}
                fill="none"
                stroke="#D6B07B"
                strokeWidth="1.8"
              />
              <circle cx="18" cy={y + 16} r="3" fill="#C99E67" />
            </g>
          );
        })}

        {/* Inner pillar bead */}
        <rect
          x={side === "left" ? 32 : 0}
          y="0"
          width="4"
          height="280"
          fill="#DFBE8E"
        />
      </svg>
    </div>
  );
}
