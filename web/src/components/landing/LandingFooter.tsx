import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { KolamPath } from "./KolamPath";

export function LandingFooter() {
  return (
    <footer className="bg-neel text-khadi">
      <div className="border-b border-zari/30 bg-khadi-deep/50 py-2">
        <KolamPath strokeColor="#B3261E" dotColor="#C9A227" />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <BrandLogo href="/" variant="dark" />
            <p className="mt-3 text-sm text-khadi/80">
              AI data analyst for Indian businesses. Read-only, PII-masked, inspectable SQL.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-khadi/90"
          >
            <a href="#how-it-works" className="hover:text-haldi transition-colors">
              How it works
            </a>
            <a href="#trust" className="hover:text-haldi transition-colors">
              Trust
            </a>
            <a href="#pricing" className="hover:text-haldi transition-colors">
              Pricing
            </a>
            <Link href="/login" className="hover:text-haldi transition-colors">
              Sign in
            </Link>
            <Link href="/signup" className="font-medium text-haldi hover:underline">
              Start free
            </Link>
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-khadi/15 pt-6 text-xs text-khadi/70 sm:flex-row sm:items-center">
          <span>Munshi · Trustworthy AI Bookkeeper</span>
          <span>Made in Mangaluru, India</span>
        </div>
      </div>
    </footer>
  );
}
