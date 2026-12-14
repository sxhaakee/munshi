import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  variant?: "light" | "dark";
}

export function BrandLogo({ href = "/", variant = "light" }: BrandLogoProps) {
  const isDark = variant === "dark";

  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2.5 transition-opacity hover:opacity-90 ${
        isDark ? "text-khadi" : "text-ink"
      }`}
    >
      {/* Tiny bahi-khata ledger mark */}
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="4"
          y="3"
          width="24"
          height="26"
          rx="3.5"
          fill="#B3261E"
          stroke="#C9A227"
          strokeWidth="1.25"
        />
        {/* Spine stitching */}
        <path
          d="M8.5 5.5v21"
          stroke="#C9A227"
          strokeWidth="1.2"
          strokeDasharray="2.5 2"
          strokeLinecap="round"
        />
        {/* Khadi page corner peek */}
        <path
          d="M12 7.5h12.5v17H12z"
          fill="#F6EFE3"
          stroke="#C9A227"
          strokeWidth="0.75"
        />
        {/* Ledger vertical red line */}
        <path d="M15 7.5v17" stroke="#B3261E" strokeWidth="0.7" opacity="0.65" />
        {/* Mor-teal mini rising chart inside the ledger */}
        <path
          d="M16.8 19.5l2.2-2.6 2 1.6 2.3-4.2"
          stroke="#0F6E6E"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="23.3" cy="14.3" r="1.2" fill="#E3A018" />
      </svg>

      <span className="flex items-baseline gap-1.5">
        <span
          className={`font-devanagari text-lg leading-none ${
            isDark ? "text-haldi" : "text-sindoor"
          }`}
        >
          मुंशी
        </span>
        <span className="font-display text-xl font-semibold tracking-tight">
          Munshi
        </span>
      </span>
    </Link>
  );
}
