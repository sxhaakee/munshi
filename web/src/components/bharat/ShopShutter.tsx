"use client";

import { useId } from "react";

export interface ShopShutterProps {
  className?: string;
  openProgress?: number;
}

const SLAT_INDICES = Array.from({ length: 12 }, (_, idx) => idx);

export function ShopShutter({
  className = "",
  openProgress = 0.25,
}: ShopShutterProps) {
  const uid = useId().replace(/:/g, "");
  const slatId = `${uid}-shutter-slat`;
  const drumId = `${uid}-shutter-drum`;
  const frameId = `${uid}-shutter-frame`;
  const clipId = `${uid}-shutter-clip`;

  const clamped = Math.max(0, Math.min(1, openProgress));
  const translateY = -clamped * 158;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inline-block select-none ${className}`}
    >
      <svg viewBox="0 0 320 220" className="h-full w-full" fill="none">
        <defs>
          <linearGradient id={slatId} x1="0" y1="0" x2="0" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#94A0AC" />
            <stop offset="32%" stopColor="#D3DCE4" />
            <stop offset="70%" stopColor="#7C8894" />
            <stop offset="100%" stopColor="#4B5560" />
          </linearGradient>
          <linearGradient id={drumId} x1="0" y1="8" x2="0" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5D6874" />
            <stop offset="50%" stopColor="#3B444E" />
            <stop offset="100%" stopColor="#262D35" />
          </linearGradient>
          <linearGradient id={frameId} x1="0" y1="0" x2="18" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2D3640" />
            <stop offset="100%" stopColor="#576370" />
          </linearGradient>
          <clipPath id={clipId}>
            <rect x="22" y="34" width="276" height="178" />
          </clipPath>
        </defs>

        {/* Side vertical guide channels */}
        <rect x="10" y="28" width="12" height="186" rx="2" fill={`url(#${frameId})`} stroke="#1F242B" strokeWidth="1" />
        <rect x="298" y="28" width="12" height="186" rx="2" fill={`url(#${frameId})`} stroke="#1F242B" strokeWidth="1" />

        {/* Corrugated steel shutter slats rolling cleanly up into the drum */}
        <g clipPath={`url(#${clipId})`}>
          <g transform={`translate(0, ${translateY})`}>
            <g data-shutter-curtain>
            {SLAT_INDICES.map((idx) => {
              const y = 34 + idx * 14;
              return (
                <g key={idx} transform={`translate(0, ${y})`}>
                  <rect
                    x="22"
                    y="0"
                    width="276"
                    height="14"
                    fill={`url(#${slatId})`}
                    stroke="#3C4550"
                    strokeWidth="0.7"
                  />
                  <line x1="22" y1="4" x2="298" y2="4" stroke="#F0F5FA" strokeOpacity="0.45" strokeWidth="0.9" />
                  {idx < 2 && (
                    <g fill="#2B343E" fillOpacity="0.55">
                      {[46, 86, 126, 166, 206, 246].map((vx) => (
                        <rect key={vx} x={vx} y="6" width="16" height="2.4" rx="1.2" />
                      ))}
                    </g>
                  )}
                </g>
              );
            })}

            {/* Painted sindoor & haldi shop stripe band on lower slats */}
            <rect x="22" y="156" width="276" height="6" fill="#B3261E" fillOpacity="0.88" />
            <rect x="22" y="162" width="276" height="3" fill="#E3A018" fillOpacity="0.9" />

            {/* Heavy bottom T-bar handle plate with brass side latches & central lock ring */}
            <rect
              x="22"
              y="196"
              width="276"
              height="14"
              fill="#313942"
              stroke="#1C2228"
              strokeWidth="1"
            />
            <rect x="40" y="200" width="24" height="6" rx="1.5" fill="#C9A227" />
            <rect x="34" y="201.5" width="8" height="3" rx="1" fill="#F6DF93" />
            <rect x="256" y="200" width="24" height="6" rx="1.5" fill="#C9A227" />
            <rect x="278" y="201.5" width="8" height="3" rx="1" fill="#F6DF93" />
            <rect x="148" y="198" width="24" height="10" rx="2" fill="#8C97A3" stroke="#1C2228" strokeWidth="0.9" />
            <circle cx="160" cy="203" r="2.2" fill="#1C2228" />
            </g>
          </g>

          {/* Top drum hood cast shadow over slats */}
          <rect x="22" y="34" width="276" height="8" fill="#1F242B" fillOpacity="0.22" />
        </g>

        {/* Top rolling drum hood housing */}
        <rect
          x="6"
          y="6"
          width="308"
          height="30"
          rx="4"
          fill={`url(#${drumId})`}
          stroke="#1D2228"
          strokeWidth="1.2"
        />
        <line x1="12" y1="12" x2="308" y2="12" stroke="#8F9CA9" strokeOpacity="0.45" strokeWidth="1" />
        {[28, 160, 292].map((rx) => (
          <circle key={rx} cx={rx} cy="21" r="2.2" fill="#9AA6B2" />
        ))}
      </svg>
    </div>
  );
}
