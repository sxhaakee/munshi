"use client";

import { useId } from "react";

export interface PatangProps {
  className?: string;
  variant?: "sindoor" | "marigold" | "mor";
  flip?: boolean;
}

const PALETTES = {
  sindoor: {
    top: "#C93329",
    bottom: "#981D16",
    band: "#E3A018",
    tail: "#F28C28",
  },
  marigold: {
    top: "#F28C28",
    bottom: "#D96A16",
    band: "#B3261E",
    tail: "#E3A018",
  },
  mor: {
    top: "#158484",
    bottom: "#0B5757",
    band: "#E3A018",
    tail: "#B3261E",
  },
} as const;

export function Patang({
  className = "",
  variant = "sindoor",
  flip = false,
}: PatangProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `${uid}-patang-paper`;
  const sheenId = `${uid}-patang-sheen`;
  const palette = PALETTES[variant];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inline-block select-none ${
        flip ? "-scale-x-100" : ""
      } ${className}`}
    >
      <svg viewBox="0 0 120 156" className="h-full w-full overflow-visible" fill="none">
        <defs>
          <linearGradient id={gradId} x1="20" y1="12" x2="96" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.top} />
            <stop offset="100%" stopColor={palette.bottom} />
          </linearGradient>
          <linearGradient id={sheenId} x1="20" y1="14" x2="64" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFDF9" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FFFDF9" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Trailing manja cotton spool thread */}
        <path
          d="M54 68 C32 96, 18 118, 4 152"
          stroke="#FFFDF9"
          strokeOpacity="0.6"
          strokeWidth="1.1"
          strokeDasharray="3 2.5"
        />

        {/* Fluttering triangular paper tail (pooch) */}
        <path
          d="M72 95 L88 124 L69 119 L74 128 L61 102 Z"
          fill={palette.tail}
          stroke="#5D3E07"
          strokeOpacity="0.25"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />

        {/* Diamond paper kite body (tilted for flight) */}
        <g transform="rotate(-18 58 54)">
          <path
            d="M58 10 L96 52 L58 98 L20 52 Z"
            fill={`url(#${gradId})`}
            stroke="#5D3E07"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Contrast diagonal band */}
          <path d="M35 35 L81 35 L92 48 L24 48 Z" fill={palette.band} fillOpacity="0.9" />

          {/* Paper sunlit fold sheen on left facet */}
          <path d="M58 10 L58 98 L20 52 Z" fill={`url(#${sheenId})`} />

          {/* Curved horizontal bamboo bow (thadda) */}
          <path
            d="M21 51 C38 30, 78 30, 95 51"
            stroke="#5C3B18"
            strokeOpacity="0.65"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Central vertical bamboo spine (kadda) */}
          <path
            d="M58 11 V97"
            stroke="#5C3B18"
            strokeOpacity="0.65"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Tiny rosette patch at bridle knot */}
          <circle cx="58" cy="40" r="3" fill="#FFFDF9" stroke="#C9A227" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}
