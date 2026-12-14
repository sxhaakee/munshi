import { useId } from "react";

export interface PalmsProps {
  className?: string;
  variant?: "coastal" | "cluster";
}

export function Palms({ className = "", variant = "coastal" }: PalmsProps) {
  const uid = useId().replace(/:/g, "");
  const silhouetteId = `${uid}-palm-silhouette`;
  const midSilhouetteId = `${uid}-palm-mid`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inline-block select-none ${className}`}
    >
      <svg viewBox="0 0 360 220" className="h-full w-full overflow-visible" fill="none">
        <defs>
          <linearGradient id={silhouetteId} x1="0" y1="20" x2="0" y2="220" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1B3152" />
            <stop offset="100%" stopColor="#111E33" />
          </linearGradient>
          <linearGradient id={midSilhouetteId} x1="0" y1="40" x2="0" y2="220" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#264066" />
            <stop offset="100%" stopColor="#172844" />
          </linearGradient>
        </defs>

        {/* Background smaller coastal coconut palm */}
        <g data-palm-layer="back">
          <path
            d="M242 220 C248 168, 258 130, 272 96 L278 97 C267 132, 260 170, 254 220 Z"
            fill={`url(#${midSilhouetteId})`}
          />
          <PalmCrown cx={275} cy={95} scale={0.74} fill="#1F3454" highlight="#6387BA" />
        </g>

        {/* Foreground tall sweeping coconut palm */}
        <g data-palm-layer="front">
          <path
            d="M118 220 C122 154, 140 104, 168 58 L175 61 C152 108, 138 158, 134 220 Z"
            fill={`url(#${silhouetteId})`}
          />
          {/* Subtle trunk bark ring highlights */}
          {[88, 110, 132, 154, 176, 198].map((ty, idx) => (
            <path
              key={ty}
              d={`M${155 - idx * 5.2} ${ty} Q${161 - idx * 5.2} ${ty - 2} ${165 - idx * 5.2} ${ty + 1}`}
              stroke="#5A80B6"
              strokeOpacity="0.48"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          ))}
          <PalmCrown cx={171} cy={58} scale={1} fill="#101D33" highlight="#5E83B8" />
        </g>

        {variant === "cluster" && (
          <g data-palm-layer="mid">
            <path
              d="M62 220 C56 172, 46 138, 34 108 L40 106 C54 136, 66 170, 72 220 Z"
              fill={`url(#${midSilhouetteId})`}
            />
            <PalmCrown cx={36} cy={106} scale={0.68} fill="#1A2E4C" highlight="#6084B8" />
          </g>
        )}
      </svg>
    </div>
  );
}

function PalmCrown({
  cx,
  cy,
  scale,
  fill,
  highlight,
}: {
  cx: number;
  cy: number;
  scale: number;
  fill: string;
  highlight: string;
}) {
  const fronds = [
    { angle: -64, len: 68, droop: 22 },
    { angle: -34, len: 74, droop: 18 },
    { angle: -8, len: 62, droop: 14 },
    { angle: 24, len: 72, droop: 18 },
    { angle: 54, len: 68, droop: 24 },
    { angle: 125, len: 62, droop: 24 },
    { angle: 162, len: 70, droop: 18 },
    { angle: 196, len: 66, droop: 16 },
  ];

  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Cluster of 3 coconuts at crown base */}
      <circle cx="-5" cy="7" r="4.5" fill="#18273F" />
      <circle cx="4" cy="8" r="4.5" fill="#1E314F" />
      <circle cx="0" cy="4" r="4" fill="#2A4267" />

      {fronds.map((frond) => (
        <g key={frond.angle} transform={`rotate(${frond.angle})`}>
          <path
            d={`M0 0 C${frond.len * 0.45} -10, ${frond.len * 0.85} -2, ${frond.len} ${frond.droop} C${frond.len * 0.78} ${frond.droop * 0.42}, ${frond.len * 0.42} 2, 0 3 Z`}
            fill={fill}
          />
          <path
            d={`M2 0 C${frond.len * 0.45} -9, ${frond.len * 0.82} -2, ${frond.len - 2} ${frond.droop - 1}`}
            stroke={highlight}
            strokeOpacity="0.45"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  );
}
