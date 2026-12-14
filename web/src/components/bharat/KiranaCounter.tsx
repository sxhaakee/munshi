"use client";

import { useId, useRef } from "react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

export interface UpiQrStandProps {
  className?: string;
  pulseQr?: boolean;
  pulseMode?: "scroll" | "external";
}

function UpiQrStandGraphic({ pulseQr }: { pulseQr: boolean }) {
  return (
    <g>
      {/* Optional pulse rings + visual ting wave arcs */}
      <circle
        data-kirana-qr-ring
        cx="21"
        cy="24"
        r="22"
        stroke="#0F6E6E"
        strokeWidth="1.8"
        strokeOpacity={pulseQr ? "0.75" : "0"}
      />
      <circle
        data-kirana-qr-ring-2
        cx="21"
        cy="24"
        r="26"
        stroke="#E3A018"
        strokeWidth="1.2"
        strokeOpacity={pulseQr ? "0.45" : "0"}
      />
      {pulseQr && (
        <g data-kirana-qr-ting stroke="#0F6E6E" strokeLinecap="round" fill="none">
          <path d="M43 4 C47 1, 50 5, 48 10" strokeWidth="1.6" />
          <path d="M47 0 C53 -3, 57 3, 53 12" strokeWidth="1.3" strokeOpacity="0.7" />
        </g>
      )}
      {/* Acrylic / wood easel foot */}
      <path d="M8 58 L12 50 H30 L34 58 Z" fill="#23395B" />
      {/* Stand card */}
      <rect x="2" y="2" width="38" height="49" rx="4" fill="#FFFDF9" stroke="#C9A227" strokeWidth="1.4" />
      <rect x="5" y="5" width="32" height="6" rx="1.5" fill="#0F6E6E" />
      {/* Clean blank QR matrix pattern */}
      <g fill="#1F1A17">
        <rect x="8" y="15" width="8" height="8" rx="1" />
        <rect x="10" y="17" width="4" height="4" fill="#FFFDF9" />
        <rect x="26" y="15" width="8" height="8" rx="1" />
        <rect x="28" y="17" width="4" height="4" fill="#FFFDF9" />
        <rect x="8" y="33" width="8" height="8" rx="1" />
        <rect x="10" y="35" width="4" height="4" fill="#FFFDF9" />
        <rect x="19" y="16" width="4" height="4" />
        <rect x="18" y="24" width="5" height="5" />
        <rect x="26" y="26" width="4" height="4" />
        <rect x="20" y="33" width="5" height="4" />
        <rect x="28" y="35" width="6" height="6" />
      </g>
    </g>
  );
}

/** Standalone blank UPI QR stand SVG actor with optional scroll/external pulse rings. */
export function UpiQrStand({
  className = "",
  pulseQr = true,
  pulseMode = "external",
}: UpiQrStandProps) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!pulseQr || pulseMode === "external") {
        return;
      }
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: scopeRef.current,
            start: "top 85%",
            once: true,
          },
        });
        tl.fromTo(
          "[data-kirana-qr-ring]",
          { scale: 0.72, opacity: 0.92, transformOrigin: "center center" },
          { scale: 1.65, opacity: 0, duration: 1.15, ease: "expo.out" },
          0,
        )
          .fromTo(
            "[data-kirana-qr-ring-2]",
            { scale: 0.75, opacity: 0.75, transformOrigin: "center center" },
            { scale: 1.95, opacity: 0, duration: 1.2, ease: "expo.out" },
            0.16,
          )
          .fromTo(
            "[data-kirana-qr-ting]",
            { scale: 0.7, opacity: 0, transformOrigin: "bottom left" },
            { scale: 1.12, opacity: 1, duration: 0.35, ease: "back.out(2)" },
            0.05,
          );
      });
    },
    { scope: scopeRef, dependencies: [pulseQr, pulseMode] },
  );

  return (
    <div
      ref={scopeRef}
      aria-hidden="true"
      className={`pointer-events-none inline-block select-none ${className}`}
    >
      <svg viewBox="-2 -4 58 64" className="h-full w-full overflow-visible" fill="none">
        <UpiQrStandGraphic pulseQr={pulseQr} />
      </svg>
    </div>
  );
}

export interface KiranaCounterProps {
  className?: string;
  pulseQr?: boolean;
  pulseMode?: "scroll" | "external";
  eveningGlow?: boolean;
}

export function KiranaCounter({
  className = "",
  pulseQr = false,
  pulseMode = "scroll",
  eveningGlow = false,
}: KiranaCounterProps) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const woodTopId = `${uid}-wood-top`;
  const woodFrontId = `${uid}-wood-front`;
  const steelId = `${uid}-steel`;
  const glassId = `${uid}-glass`;
  const brassId = `${uid}-kirana-brass`;
  const glowWashId = `${uid}-counter-glow`;

  useGSAP(
    () => {
      if (!pulseQr || pulseMode === "external") {
        return;
      }
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: scopeRef.current,
            start: "top 82%",
            once: true,
          },
        });
        tl.fromTo(
          "[data-kirana-qr-ring]",
          { scale: 0.72, opacity: 0.92, transformOrigin: "center center" },
          {
            scale: 1.65,
            opacity: 0,
            duration: 1.15,
            ease: "expo.out",
          },
          0,
        )
          .fromTo(
            "[data-kirana-qr-ring-2]",
            { scale: 0.75, opacity: 0.75, transformOrigin: "center center" },
            {
              scale: 1.95,
              opacity: 0,
              duration: 1.2,
              ease: "expo.out",
            },
            0.16,
          )
          .fromTo(
            "[data-kirana-qr-ting]",
            { scale: 0.7, opacity: 0, transformOrigin: "bottom left" },
            {
              scale: 1.12,
              opacity: 1,
              duration: 0.35,
              ease: "back.out(2)",
            },
            0.05,
          );
      });
    },
    { scope: scopeRef, dependencies: [pulseQr, pulseMode] },
  );

  return (
    <div
      ref={scopeRef}
      aria-hidden="true"
      className={`pointer-events-none inline-block select-none ${className}`}
    >
      <svg viewBox="0 0 380 230" className="h-full w-full" fill="none">
        <defs>
          <linearGradient id={woodTopId} x1="18" y1="126" x2="362" y2="146" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B8733B" />
            <stop offset="50%" stopColor="#9A5928" />
            <stop offset="100%" stopColor="#774119" />
          </linearGradient>
          <linearGradient id={woodFrontId} x1="26" y1="146" x2="26" y2="214" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7C441B" />
            <stop offset="100%" stopColor="#4F280D" />
          </linearGradient>
          <linearGradient id={steelId} x1="0" y1="0" x2="40" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9DA7B2" />
            <stop offset="35%" stopColor="#EFF4F8" />
            <stop offset="72%" stopColor="#B2BCC6" />
            <stop offset="100%" stopColor="#6D7680" />
          </linearGradient>
          <linearGradient id={glassId} x1="0" y1="0" x2="34" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
            <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id={brassId} x1="0" y1="0" x2="40" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FCE79C" />
            <stop offset="50%" stopColor="#DDA839" />
            <stop offset="100%" stopColor="#85580D" />
          </linearGradient>
          <radialGradient id={glowWashId} cx="50%" cy="62%" r="55%">
            <stop offset="0%" stopColor="#FFE184" stopOpacity="0.46" />
            <stop offset="55%" stopColor="#F28C28" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#F28C28" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Warm evening diya glow across counter */}
        {eveningGlow && (
          <ellipse
            data-counter-glow
            cx="190"
            cy="128"
            rx="178"
            ry="76"
            fill={`url(#${glowWashId})`}
          />
        )}

        {/* Ground shadow under wooden counter */}
        <ellipse cx="190" cy="218" rx="166" ry="7" fill="#1F1A17" fillOpacity="0.18" />

        {/* Glass spice & dal jars on counter left */}
        {[
          { x: 42, fill: "#E3A018", levelY: 74, lid: "#B3261E" },
          { x: 82, fill: "#FAF3E4", levelY: 68, lid: "#0F6E6E" },
          { x: 122, fill: "#B8331B", levelY: 78, lid: "#C9A227" },
        ].map((jar) => (
          <g key={jar.x} transform={`translate(${jar.x}, 48)`}>
            {/* Jar body */}
            <rect
              x="0"
              y="12"
              width="32"
              height="66"
              rx="6"
              fill="#FFFDF9"
              fillOpacity="0.5"
              stroke="#5B5048"
              strokeOpacity="0.45"
              strokeWidth="1.1"
            />
            {/* Contents (dal, basmati rice, chilli spice) */}
            <rect
              x="2.5"
              y={jar.levelY - 48}
              width="27"
              height={75.5 - (jar.levelY - 48)}
              rx="4"
              fill={jar.fill}
            />
            {/* Glass reflection highlight */}
            <rect data-jar-glint x="4" y="16" width="6" height="58" rx="3" fill={`url(#${glassId})`} />
            <line x1="26" y1="20" x2="26" y2="66" stroke="#FFFDF9" strokeOpacity="0.28" strokeWidth="1" strokeLinecap="round" />
            {/* Metal screw lid */}
            <rect x="3" y="4" width="26" height="9" rx="2.5" fill={jar.lid} stroke="#1F1A17" strokeOpacity="0.25" strokeWidth="0.9" />
            <line x1="6" y1="7" x2="26" y2="7" stroke="#FFFDF9" strokeOpacity="0.45" strokeWidth="1" />
          </g>
        ))}

        {/* Stacked stainless-steel kirana dabbas */}
        <g transform="translate(172, 62)">
          {/* Lower wide dabba */}
          <rect x="0" y="34" width="44" height="30" rx="3" fill={`url(#${steelId})`} stroke="#58616B" strokeWidth="1" />
          <rect x="-2" y="30" width="48" height="6" rx="2" fill="#DCE4EC" stroke="#58616B" strokeWidth="0.9" />
          {/* Upper smaller dabba */}
          <rect x="6" y="6" width="32" height="24" rx="2.5" fill={`url(#${steelId})`} stroke="#58616B" strokeWidth="1" />
          <rect x="4" y="2" width="36" height="5.5" rx="2" fill="#E6EEF5" stroke="#58616B" strokeWidth="0.9" />
          <rect x="16" y="-2" width="12" height="4" rx="1.5" fill="#9AA4AE" />
        </g>

        {/* Compact brass shop scale */}
        <g transform="translate(232, 72)">
          <rect x="14" y="46" width="32" height="8" rx="2" fill={`url(#${brassId})`} stroke="#5D3E07" strokeWidth="1" />
          <rect x="27" y="18" width="6" height="28" fill={`url(#${brassId})`} stroke="#5D3E07" strokeWidth="0.9" />
          <path d="M6 20 H54" stroke="#7A520B" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="8" y1="20" x2="2" y2="38" stroke="#8F610F" strokeWidth="0.9" />
          <line x1="8" y1="20" x2="14" y2="38" stroke="#8F610F" strokeWidth="0.9" />
          <path d="M0 38 C2 44, 14 44, 16 38 Z" fill={`url(#${brassId})`} stroke="#5D3E07" strokeWidth="0.8" />
          <line x1="52" y1="20" x2="46" y2="38" stroke="#8F610F" strokeWidth="0.9" />
          <line x1="52" y1="20" x2="58" y2="38" stroke="#8F610F" strokeWidth="0.9" />
          <path d="M44 38 C46 44, 58 44, 60 38 Z" fill={`url(#${brassId})`} stroke="#5D3E07" strokeWidth="0.8" />
        </g>

        {/* Blank UPI QR Stand on right side (no brand name/logo) */}
        <g transform="translate(306, 68)">
          <UpiQrStandGraphic pulseQr={pulseQr} />
        </g>

        {/* Seasoned teak wooden counter top */}
        <path
          d="M14 126 H366 L356 144 H24 Z"
          fill={`url(#${woodTopId})`}
          stroke="#4E270D"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <line x1="20" y1="130" x2="360" y2="130" stroke="#DF9D64" strokeOpacity="0.55" strokeWidth="1.1" />

        {/* Wooden counter front apron with recessed panels */}
        <rect
          x="24"
          y="144"
          width="332"
          height="70"
          rx="2"
          fill={`url(#${woodFrontId})`}
          stroke="#3E1E08"
          strokeWidth="1.2"
        />
        {[40, 144, 248].map((px) => (
          <rect
            key={px}
            x={px}
            y="156"
            width="92"
            height="46"
            rx="3"
            fill="#683715"
            stroke="#9E5E2E"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
        ))}
        {/* Brass corner brackets */}
        <circle cx="32" cy="152" r="2.2" fill="#C9A227" />
        <circle cx="348" cy="152" r="2.2" fill="#C9A227" />
      </svg>
    </div>
  );
}
