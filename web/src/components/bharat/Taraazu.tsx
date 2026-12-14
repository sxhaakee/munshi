"use client";

import { useId } from "react";

export interface TaraazuProps {
  className?: string;
  tilt?: number;
  leftLabel?: string;
  rightLabel?: string;
}

export function Taraazu({
  className = "",
  tilt = 0,
  leftLabel = "Speed",
  rightLabel = "Safety",
}: TaraazuProps) {
  const uid = useId().replace(/:/g, "");
  const brassId = `${uid}-taraazu-brass`;
  const brassDarkId = `${uid}-taraazu-brass-dark`;
  const panId = `${uid}-taraazu-pan`;

  const clampedTilt = Math.max(-14, Math.min(14, tilt));
  const dy = Math.sin((clampedTilt * Math.PI) / 180) * 66;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inline-block select-none ${className}`}
    >
      <svg viewBox="0 0 260 212" className="h-full w-full overflow-visible" fill="none">
        <defs>
          <linearGradient id={brassId} x1="80" y1="20" x2="180" y2="195" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF0B5" />
            <stop offset="35%" stopColor="#DDA839" />
            <stop offset="72%" stopColor="#AE7B18" />
            <stop offset="100%" stopColor="#6E4909" />
          </linearGradient>
          <linearGradient id={brassDarkId} x1="60" y1="168" x2="200" y2="196" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D6A134" />
            <stop offset="50%" stopColor="#8F610F" />
            <stop offset="100%" stopColor="#543605" />
          </linearGradient>
          <linearGradient id={panId} x1="0" y1="0" x2="64" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8DE8D" />
            <stop offset="55%" stopColor="#C9942A" />
            <stop offset="100%" stopColor="#774E0B" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="130" cy="195" rx="68" ry="8" fill="#1F1A17" fillOpacity="0.16" />

        {/* Stepped turned brass plinth base */}
        <path
          d="M78 188 H182 L174 176 H86 Z"
          fill={`url(#${brassDarkId})`}
          stroke="#543605"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <rect
          x="94"
          y="168"
          width="72"
          height="8"
          rx="3"
          fill={`url(#${brassId})`}
          stroke="#543605"
          strokeWidth="1.1"
        />

        {/* Turned central vertical brass pillar */}
        <path
          d="M124 168 L126 52 H134 L136 168 Z"
          fill={`url(#${brassId})`}
          stroke="#543605"
          strokeWidth="1.1"
        />
        {/* Decorative turned rings */}
        <ellipse cx="130" cy="146" rx="10" ry="4" fill="#E6B64B" stroke="#543605" strokeWidth="1" />
        <ellipse cx="130" cy="108" rx="8" ry="3.5" fill="#E6B64B" stroke="#543605" strokeWidth="1" />

        {/* Fulcrum pointer arch (kaanta housing) */}
        <path
          d="M119 52 C119 36, 141 36, 141 52 Z"
          fill={`url(#${brassId})`}
          stroke="#543605"
          strokeWidth="1.2"
        />
        <circle cx="130" cy="24" r="7" fill="none" stroke="#8F610F" strokeWidth="3" />
        <circle cx="130" cy="24" r="7" fill="none" stroke="#F8DE8D" strokeWidth="1.2" />

        {/* Tilting balance beam */}
        <g
          data-taraazu-beam
          transform={clampedTilt !== 0 ? `rotate(${clampedTilt} 130 56)` : undefined}
        >
          {/* Pointer needle */}
          <path d="M130 34 L127 54 H133 Z" fill="#B3261E" />

          {/* Ornate tapered brass beam */}
          <path
            d="M52 58 C78 52, 108 51, 130 51 C152 51, 182 52, 208 58 C184 62, 152 61, 130 61 C108 61, 76 62, 52 58 Z"
            fill={`url(#${brassId})`}
            stroke="#543605"
            strokeWidth="1.2"
          />
          <circle cx="130" cy="56" r="5" fill="#FFF2BA" stroke="#543605" strokeWidth="1.2" />
          <circle cx="54" cy="58" r="3.2" fill="#E3A018" stroke="#543605" strokeWidth="1" />
          <circle cx="206" cy="58" r="3.2" fill="#E3A018" stroke="#543605" strokeWidth="1" />
        </g>

        {/* Left suspended brass pan */}
        <g data-taraazu-pan-left transform={dy !== 0 ? `translate(0, ${-dy})` : undefined}>
          <line x1="54" y1="60" x2="26" y2="124" stroke="#8F610F" strokeWidth="1.2" />
          <line x1="54" y1="60" x2="54" y2="128" stroke="#C9942A" strokeWidth="1" />
          <line x1="54" y1="60" x2="82" y2="124" stroke="#8F610F" strokeWidth="1.2" />
          <path
            d="M22 124 C24 140, 84 140, 86 124 Z"
            fill={`url(#${panId})`}
            stroke="#543605"
            strokeWidth="1.2"
          />
          <ellipse cx="54" cy="124" rx="32" ry="4.5" fill="#FCE59B" stroke="#774E0B" strokeWidth="1" />
          {/* Small brass calibration weight inside left pan */}
          <rect x="44" y="117.5" width="20" height="6" rx="2" fill="#B8811A" stroke="#543605" strokeWidth="0.8" />
          <rect x="50" y="114.5" width="8" height="3" rx="1" fill="#E6B64B" stroke="#543605" strokeWidth="0.7" />
          {leftLabel && (
            <g>
              <rect x="24" y="142" width="60" height="16" rx="8" fill="#FFFDF9" stroke="#C9A227" strokeWidth="0.9" />
              <text
                x="54"
                y="153"
                textAnchor="middle"
                className="fill-neel font-mono text-[9.5px] font-semibold uppercase tracking-wider"
              >
                {leftLabel}
              </text>
            </g>
          )}
        </g>

        {/* Right suspended brass pan */}
        <g data-taraazu-pan-right transform={dy !== 0 ? `translate(0, ${dy})` : undefined}>
          <line x1="206" y1="60" x2="178" y2="124" stroke="#8F610F" strokeWidth="1.2" />
          <line x1="206" y1="60" x2="206" y2="128" stroke="#C9942A" strokeWidth="1" />
          <line x1="206" y1="60" x2="234" y2="124" stroke="#8F610F" strokeWidth="1.2" />
          <path
            d="M174 124 C176 140, 236 140, 238 124 Z"
            fill={`url(#${panId})`}
            stroke="#543605"
            strokeWidth="1.2"
          />
          <ellipse cx="206" cy="124" rx="32" ry="4.5" fill="#FCE59B" stroke="#774E0B" strokeWidth="1" />
          {/* Small brass safety weight inside right pan */}
          <rect x="196" y="117.5" width="20" height="6" rx="2" fill="#0F6E6E" stroke="#0B5555" strokeWidth="0.8" />
          <rect x="202" y="114.5" width="8" height="3" rx="1" fill="#C9A227" stroke="#543605" strokeWidth="0.7" />
          {rightLabel && (
            <g>
              <rect x="176" y="142" width="60" height="16" rx="8" fill="#FFFDF9" stroke="#C9A227" strokeWidth="0.9" />
              <text
                x="206"
                y="153"
                textAnchor="middle"
                className="fill-mor font-mono text-[9.5px] font-semibold uppercase tracking-wider"
              >
                {rightLabel}
              </text>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
