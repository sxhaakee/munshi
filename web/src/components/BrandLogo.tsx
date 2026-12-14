import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  variant?: "light" | "dark";
  brassChip?: boolean;
}

export function BrandLogo({
  href = "/",
  variant = "light",
  brassChip = false,
}: BrandLogoProps) {
  const isDark = variant === "dark";

  return (
    <Link
      href={href}
      className={`inline-flex shrink-0 items-center gap-2 transition-all hover:opacity-95 focus-visible:outline-2 focus-visible:outline-haldi focus-visible:outline-offset-2 sm:gap-2.5 ${
        brassChip
          ? "relative rounded-xl border border-[#8F6516]/45 bg-gradient-to-br from-[#F7E5AE] via-[#E5BE63] to-[#CFA03A] px-2.5 py-1 text-ink shadow-[inset_0_1px_0_rgba(255,250,226,0.9),0_2px_6px_-2px_rgba(31,26,23,0.22)] hover:brightness-[1.03] sm:px-3 sm:py-1.5"
          : isDark
            ? "text-khadi hover:opacity-90"
            : "text-ink hover:opacity-90"
      }`}
    >
      {brassChip && (
        <span
          aria-hidden="true"
          className="hidden h-1.5 w-1.5 rounded-full border border-[#5D3E07]/40 bg-[#FFF3C4]/80 sm:inline-block"
        />
      )}
      {/* Tiny bahi-khata ledger mark */}
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="h-6 w-6 shrink-0 sm:h-7 sm:w-7"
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
            brassChip
              ? "text-sindoor-deep"
              : isDark
                ? "text-haldi"
                : "text-sindoor"
          }`}
        >
          मुंशी
        </span>
        <span className="font-display text-xl font-semibold tracking-tight">
          Munshi
        </span>
      </span>

      {brassChip && (
        <span
          aria-hidden="true"
          className="hidden h-1.5 w-1.5 rounded-full border border-[#5D3E07]/40 bg-[#FFF3C4]/80 sm:inline-block"
        />
      )}
    </Link>
  );
}
