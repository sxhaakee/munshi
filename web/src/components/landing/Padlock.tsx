"use client";

import { useRef } from "react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

export function Padlock({ className = "" }: { className?: string }) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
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

        tl.from("[data-lock-shackle]", {
          y: -12,
          duration: 0.7,
          ease: "expo.out",
        }).from(
          "[data-lock-clasp]",
          {
            scale: 0.85,
            opacity: 0,
            transformOrigin: "center",
            duration: 0.45,
            ease: "expo.out",
          },
          "-=0.25",
        );
      });
    },
    { scope: scopeRef },
  );

  return (
    <div ref={scopeRef} className={className} aria-hidden="true">
      <svg
        viewBox="0 0 180 190"
        className="h-36 w-36 sm:h-44 sm:w-44"
        fill="none"
      >
        <defs>
          <linearGradient id="brass-body" x1="25" y1="70" x2="155" y2="170" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E3A018" />
            <stop offset="45%" stopColor="#C9A227" />
            <stop offset="100%" stopColor="#8E6B10" />
          </linearGradient>
          <linearGradient id="brass-shackle" x1="50" y1="18" x2="130" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EDE2CF" />
            <stop offset="45%" stopColor="#C9A227" />
            <stop offset="100%" stopColor="#7C5D0E" />
          </linearGradient>
        </defs>

        {/* Soft ground shadow */}
        <ellipse cx="90" cy="176" rx="52" ry="7" fill="#1F1A17" fillOpacity="0.1" />

        {/* Brass shackle */}
        <g data-lock-shackle>
          <path
            d="M54 84 V54 C54 32 70 20 90 20 C110 20 126 32 126 54 V84"
            stroke="url(#brass-shackle)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M54 84 V54 C54 32 70 20 90 20 C110 20 126 32 126 54 V84"
            stroke="#FFFDF9"
            strokeOpacity="0.35"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        {/* Traditional Indian heavy rectangular/chamfered brass body */}
        <rect
          x="32"
          y="74"
          width="116"
          height="94"
          rx="16"
          fill="url(#brass-body)"
          stroke="#6F510B"
          strokeWidth="2"
        />

        {/* Engraved inner border */}
        <rect
          x="42"
          y="84"
          width="96"
          height="74"
          rx="10"
          fill="none"
          stroke="#FFFDF9"
          strokeOpacity="0.4"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />

        {/* Four corner rivets */}
        {[
          [49, 91],
          [131, 91],
          [49, 151],
          [131, 151],
        ].map(([cx, cy]) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="3.2"
            fill="#6F510B"
            stroke="#F6EFE3"
            strokeWidth="0.9"
          />
        ))}

        {/* Escutcheon plate & keyhole */}
        <g data-lock-clasp>
          <rect
            x="72"
            y="100"
            width="36"
            height="44"
            rx="18"
            fill="#23395B"
            stroke="#F6EFE3"
            strokeOpacity="0.5"
            strokeWidth="1.4"
          />
          <circle cx="90" cy="116" r="6" fill="#1F1A17" />
          <path d="M86.5 119 L85 135 H95 L93.5 119 Z" fill="#1F1A17" />
        </g>

        {/* Sindoor wax seal stamp accent on corner */}
        <g transform="translate(132, 146)">
          <circle cx="0" cy="0" r="14" fill="#B3261E" stroke="#C9A227" strokeWidth="1.5" />
          <path
            d="M-5 0.5 L-1.5 4 L5.5 -3.5"
            stroke="#F6EFE3"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}
