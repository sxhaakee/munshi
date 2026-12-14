import Link from "next/link";

interface BrandLogoProps {
  href?: string;
}

export function BrandLogo({ href = "/" }: BrandLogoProps) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 text-stone-900">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 3v18h18" />
          <path d="M7 15l4-4 4 3 5-6" />
        </svg>
      </span>
      <span className="text-lg font-semibold tracking-tight">Munshi</span>
    </Link>
  );
}
