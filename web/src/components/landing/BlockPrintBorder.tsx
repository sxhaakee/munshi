import { useId } from "react";

interface BlockPrintBorderProps {
  className?: string;
  tone?: "light" | "deep";
}

export function BlockPrintBorder({
  className = "",
  tone = "light",
}: BlockPrintBorderProps) {
  const patternId = useId();
  const bg = tone === "deep" ? "#EDE2CF" : "#F6EFE3";

  return (
    <div
      className={`w-full overflow-hidden border-y border-zari/30 ${className}`}
      style={{ backgroundColor: bg }}
      aria-hidden="true"
    >
      <svg
        className="block h-7 w-full"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={patternId}
            width="48"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            {/* Sanganeri / Ajrakh inspired repeating floral & diamond block-print */}
            <path
              d="M0 14h48"
              stroke="#C9A227"
              strokeWidth="0.6"
              strokeOpacity="0.45"
            />
            {/* Central lotus-diamond motif */}
            <path
              d="M24 5 L29.5 14 L24 23 L18.5 14 Z"
              fill="none"
              stroke="#B3261E"
              strokeWidth="1.15"
              strokeOpacity="0.72"
            />
            <circle cx="24" cy="14" r="2.1" fill="#0F6E6E" fillOpacity="0.82" />
            {/* Flanking leaves */}
            <path
              d="M14 14 C11 10, 8 10, 6 14 C8 18, 11 18, 14 14 Z"
              fill="#23395B"
              fillOpacity="0.22"
              stroke="#23395B"
              strokeWidth="0.8"
              strokeOpacity="0.6"
            />
            <path
              d="M34 14 C37 10, 40 10, 42 14 C40 18, 37 18, 34 14 Z"
              fill="#23395B"
              fillOpacity="0.22"
              stroke="#23395B"
              strokeWidth="0.8"
              strokeOpacity="0.6"
            />
            {/* Corner zari dots */}
            <circle cx="0" cy="14" r="1.4" fill="#E3A018" />
            <circle cx="48" cy="14" r="1.4" fill="#E3A018" />
            <circle cx="24" cy="2.5" r="0.9" fill="#C9A227" />
            <circle cx="24" cy="25.5" r="0.9" fill="#C9A227" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
