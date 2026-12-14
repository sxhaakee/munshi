import { useId } from "react";

export interface MangaloreTilesProps {
  className?: string;
  tone?: "light" | "deep" | "dusk" | "night";
  flip?: boolean;
}

const BACKGROUNDS: Record<NonNullable<MangaloreTilesProps["tone"]>, string> = {
  light: "#F6EFE3",
  deep: "#EDE2CF",
  dusk: "#23395B",
  night: "#16243B",
};

export function MangaloreTiles({
  className = "",
  tone = "light",
  flip = false,
}: MangaloreTilesProps) {
  const uid = useId().replace(/:/g, "");
  const patternId = `${uid}-mangalore-tiles`;
  const tileGradId = `${uid}-tile-clay`;
  const ridgeGradId = `${uid}-tile-ridge`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-full overflow-hidden select-none ${
        flip ? "-scale-y-100" : ""
      } ${className}`}
      style={{ backgroundColor: BACKGROUNDS[tone] }}
    >
      <svg
        className="block h-11 w-full sm:h-12"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={tileGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D3653B" />
            <stop offset="55%" stopColor="#B14422" />
            <stop offset="100%" stopColor="#7C2912" />
          </linearGradient>
          <linearGradient id={ridgeGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#862D14" />
            <stop offset="45%" stopColor="#DF7C52" />
            <stop offset="100%" stopColor="#73240F" />
          </linearGradient>
          <pattern
            id={patternId}
            width="44"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            {/* Dark timber fascia eaves shadow behind tiles */}
            <rect x="0" y="34" width="44" height="14" fill="#3C2316" fillOpacity="0.22" />

            {/* Upper course interlocking Mangalore clay tile */}
            <path
              d="M0 0 H44 V19 C39 22, 34 22, 29 19 C25 22, 19 22, 15 19 C10 22, 5 22, 0 19 Z"
              fill="#9F3B1B"
            />

            {/* Main lower course Mangalore tile with twin drainage flutes */}
            <path
              d="M0 12 H44 V38 C38.5 43, 33.5 43, 28 38 C24.5 43, 19.5 43, 16 38 C10.5 43, 5.5 43, 0 38 Z"
              fill={`url(#${tileGradId})`}
              stroke="#67200D"
              strokeWidth="0.9"
            />

            {/* Twin water-channel grooves */}
            <rect x="11" y="13" width="6" height="23" rx="2.5" fill="#7D2912" fillOpacity="0.55" />
            <rect x="27" y="13" width="6" height="23" rx="2.5" fill="#7D2912" fillOpacity="0.55" />

            {/* Raised barrel overlap ridge along seam */}
            <path
              d="M0 12 C3 12, 5 14, 5 18 V38 C5 41, 0 41, 0 38 Z"
              fill={`url(#${ridgeGradId})`}
            />
            <path
              d="M44 12 C41 12, 39 14, 39 18 V38 C39 41, 44 41, 44 38 Z"
              fill={`url(#${ridgeGradId})`}
            />

            {/* Central convex rib highlight */}
            <path
              d="M21 14 H23.5 V37 H21 Z"
              fill="#EA936A"
              fillOpacity="0.45"
            />

            {/* Sunlit terracotta rim accent */}
            <path
              d="M0 12.5 H44"
              stroke="#F0A57D"
              strokeOpacity="0.4"
              strokeWidth="0.9"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
