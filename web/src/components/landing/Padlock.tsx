"use client";

import { useId, useRef } from "react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

const SIZE_CLASSES = {
  sm: "h-24 w-24 sm:h-28 sm:w-28",
  md: "h-32 w-32 sm:h-36 sm:w-36",
  lg: "h-40 w-40 sm:h-48 sm:w-48",
} as const;

export function Padlock({
  className = "",
  size = "lg",
}: {
  className?: string;
  size?: keyof typeof SIZE_CLASSES;
}) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const bodyGradId = `${uid}-tala-body`;
  const sheenGradId = `${uid}-tala-sheen`;
  const shackleGradId = `${uid}-tala-shackle`;
  const shadowGradId = `${uid}-tala-shadow`;
  const bandGradId = `${uid}-tala-band`;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        void ScrollTrigger;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: scopeRef.current,
            start: "top 90%",
            once: true,
          },
        });

        // Subtle mechanical shackle click into the brass body
        tl.from("[data-lock-shackle]", {
          y: -9,
          duration: 0.24,
          ease: "power3.in",
        })
          .to("[data-lock-shackle]", {
            y: -1.5,
            duration: 0.08,
            ease: "power1.out",
          })
          .to("[data-lock-shackle]", {
            y: 0,
            duration: 0.1,
            ease: "power2.in",
          })
          .fromTo(
            "[data-lock-escutcheon]",
            { scale: 0.96, rotation: -3 },
            {
              scale: 1,
              rotation: 0,
              transformOrigin: "center center",
              duration: 0.28,
              ease: "back.out(2.2)",
            },
            "-=0.14",
          );
      });
    },
    { scope: scopeRef },
  );

  return (
    <div ref={scopeRef} className={className} aria-hidden="true">
      <svg
        viewBox="0 0 180 200"
        className={SIZE_CLASSES[size]}
        fill="none"
      >
        <defs>
          <radialGradient id={shadowGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1F1A17" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#1F1A17" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#1F1A17" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={shackleGradId} x1="48" y1="16" x2="132" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8E3A0" />
            <stop offset="35%" stopColor="#D9A738" />
            <stop offset="72%" stopColor="#9A6B12" />
            <stop offset="100%" stopColor="#5D3E07" />
          </linearGradient>

          <linearGradient id={bodyGradId} x1="34" y1="74" x2="146" y2="178" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5D67B" />
            <stop offset="28%" stopColor="#DDA839" />
            <stop offset="65%" stopColor="#B8811A" />
            <stop offset="100%" stopColor="#6E4909" />
          </linearGradient>

          <radialGradient id={sheenGradId} cx="34%" cy="28%" r="55%">
            <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0.58" />
            <stop offset="55%" stopColor="#F5D67B" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#6E4909" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={bandGradId} x1="34" y1="104" x2="146" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8F6310" />
            <stop offset="30%" stopColor="#F2CE6E" />
            <stop offset="50%" stopColor="#FFF0B8" />
            <stop offset="70%" stopColor="#DDA839" />
            <stop offset="100%" stopColor="#7A520B" />
          </linearGradient>
        </defs>

        {/* Soft ground shadow */}
        <ellipse cx="90" cy="186" rx="54" ry="10" fill={`url(#${shadowGradId})`} />

        {/* Thick Aligarh-style brass shackle */}
        <g data-lock-shackle>
          <path
            d="M58 86 V50 C58 28 72 18 90 18 C108 18 122 28 122 50 V86"
            stroke="#5D3E07"
            strokeWidth="17"
            strokeLinecap="round"
          />
          <path
            d="M58 86 V50 C58 28 72 18 90 18 C108 18 122 28 122 50 V86"
            stroke={`url(#${shackleGradId})`}
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Specular highlight along outer curve of shackle */}
          <path
            d="M55 78 V50 C55 31 69 21 90 21 C101 21 111 24 117 31"
            stroke="#FFF9E3"
            strokeOpacity="0.55"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        {/* Brass shoulder collars where shackle seats */}
        <rect x="49" y="71" width="18" height="8" rx="3" fill="#B8811A" stroke="#5D3E07" strokeWidth="1.2" />
        <rect x="113" y="71" width="18" height="8" rx="3" fill="#B8811A" stroke="#5D3E07" strokeWidth="1.2" />

        {/* Traditional mango / teardrop-shaped heavy brass tala body */}
        <path
          d="M90 74 C126 74, 148 84, 146 112 C144 144, 122 178, 90 178 C58 178, 36 144, 34 112 C32 84, 54 74, 90 74 Z"
          fill={`url(#${bodyGradId})`}
          stroke="#5D3E07"
          strokeWidth="2.2"
        />

        {/* Soft specular brass highlight */}
        <path
          d="M90 75 C125 75, 147 85, 145 112 C143 143, 121 177, 90 177 C59 177, 37 143, 35 112 C33 85, 55 75, 90 75 Z"
          fill={`url(#${sheenGradId})`}
        />

        {/* Subtle inner engraved contour line */}
        <path
          d="M90 80 C121 80, 141 88, 139.5 112 C137.5 140, 118 171, 90 171 C62 171, 42.5 140, 40.5 112 C39 88, 59 80, 90 80 Z"
          stroke="#FFF5CC"
          strokeOpacity="0.35"
          strokeWidth="1"
        />

        {/* Engraved floral band across the midsection */}
        <g>
          <path
            d="M35.5 101 Q90 107 144.5 101 L145.5 115 Q90 121 34.5 115 Z"
            fill={`url(#${bandGradId})`}
            fillOpacity="0.45"
            stroke="#6E4909"
            strokeWidth="1.2"
          />
          <path
            d="M36 104 Q90 110 144 104"
            stroke="#FFF4C8"
            strokeOpacity="0.48"
            strokeWidth="0.9"
          />
          <path
            d="M35.5 112 Q90 118 144.5 112"
            stroke="#5D3E07"
            strokeOpacity="0.55"
            strokeWidth="0.9"
          />

          {/* Engraved floral & vine motif along the band */}
          {[52, 71, 90, 109, 128].map((cx) => (
            <g key={cx} transform={`translate(${cx}, 109.5)`}>
              <path
                d="M0 -4 C2.5 -2, 2.5 2, 0 4 C-2.5 2, -2.5 -2, 0 -4 Z"
                fill="#5D3E07"
                fillOpacity="0.55"
              />
              <path
                d="M-5 0 C-2.5 -2, -1 -2, 0 0 C-1 2, -2.5 2, -5 0 Z M5 0 C2.5 -2, 1 -2, 0 0 C1 2, 2.5 2, 5 0 Z"
                stroke="#5D3E07"
                strokeOpacity="0.6"
                strokeWidth="0.85"
                fill="none"
              />
              <circle cx="0" cy="0" r="1.1" fill="#FFF2BA" />
            </g>
          ))}
        </g>

        {/* Side brass rivets */}
        <circle cx="48" cy="91" r="2.6" fill="#6E4909" stroke="#F8E3A0" strokeWidth="0.8" />
        <circle cx="132" cy="91" r="2.6" fill="#6E4909" stroke="#F8E3A0" strokeWidth="0.8" />

        {/* Decorative Mughal-arched keyhole escutcheon */}
        <g data-lock-escutcheon>
          {/* Scalloped / cusped brass escutcheon border */}
          <path
            d="M90 121 C96 121, 101 124, 104 128 C108 131, 109 138, 107 146 C105 154, 98 163, 90 165 C82 163, 75 154, 73 146 C71 138, 72 131, 76 128 C79 124, 84 121, 90 121 Z"
            fill="#23395B"
            stroke="#F6D983"
            strokeWidth="1.6"
          />
          <path
            d="M90 123.5 C95 123.5, 99.5 126, 102 129.5 C105.5 132, 106.5 138, 104.5 145 C102.5 152, 97 160, 90 162 C83 160, 77.5 152, 75.5 145 C73.5 138, 74.5 132, 78 129.5 C80.5 126, 85 123.5, 90 123.5 Z"
            stroke="#5D3E07"
            strokeOpacity="0.6"
            strokeWidth="1"
          />
          {/* Escutcheon top & bottom brass studs */}
          <circle cx="90" cy="126.5" r="1.5" fill="#E3A018" />
          <circle cx="90" cy="159.5" r="1.5" fill="#E3A018" />
          {/* Keyhole */}
          <circle cx="90" cy="137" r="4.6" fill="#1A140F" stroke="#C9A227" strokeOpacity="0.5" strokeWidth="0.8" />
          <path d="M87.4 140 L86.2 154 H93.8 L92.6 140 Z" fill="#1A140F" />
        </g>
      </svg>
    </div>
  );
}
