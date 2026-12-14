import Link from "next/link";
import { useId } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { LandingPricing } from "@/components/LandingPricing";
import { MangaloreTiles } from "@/components/bharat";
import { AmbientLayer } from "@/components/landing/AmbientLayer";
import { DemoReplay } from "@/components/landing/DemoReplay";
import { FinalCta } from "@/components/landing/FinalCta";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { IntroCurtain } from "@/components/landing/IntroCurtain";
import { KolamPath } from "@/components/landing/KolamPath";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { MadeForSection } from "@/components/landing/MadeForSection";
import { StorySection } from "@/components/landing/StorySection";
import { TrustSection } from "@/components/landing/TrustSection";

function NavRangoliUnderline() {
  const patternId = useId().replace(/:/g, "");

  return (
    <svg
      aria-hidden="true"
      className="block h-[7px] w-full"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id={patternId}
          width="28"
          height="7"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="1.5"
            x2="28"
            y2="1.5"
            stroke="#C9A227"
            strokeOpacity="0.55"
            strokeWidth="0.9"
          />
          <circle cx="7" cy="4.2" r="1.15" fill="#E3A018" />
          <path d="M14 2.2 L16.2 4.4 L14 6.6 L11.8 4.4 Z" fill="#B3261E" />
          <circle cx="21" cy="4.2" r="1.15" fill="#0F6E6E" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

function KolamDivider({
  bgClass = "bg-khadi",
  strokeColor = "#C9A227",
  dotColor = "#B3261E",
}: {
  bgClass?: string;
  strokeColor?: string;
  dotColor?: string;
}) {
  return (
    <div aria-hidden="true" className={`${bgClass} py-2`}>
      <KolamPath strokeColor={strokeColor} dotColor={dotColor} />
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-khadi text-ink">
      <IntroCurtain />
      <AmbientLayer />

      <header className="sticky top-0 z-40 bg-khadi/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <BrandLogo brassChip />

          <nav aria-label="Primary navigation" className="flex items-center gap-3 sm:gap-6">
            <a
              href="#how-it-works"
              className="hidden whitespace-nowrap text-sm font-medium text-ink-soft transition-colors hover:text-ink md:inline"
            >
              How it works
            </a>
            <a
              href="#trust"
              className="hidden whitespace-nowrap text-sm font-medium text-ink-soft transition-colors hover:text-ink md:inline"
            >
              Trust
            </a>
            <a
              href="#pricing"
              className="hidden whitespace-nowrap text-sm font-medium text-ink-soft transition-colors hover:text-ink sm:inline"
            >
              Pricing
            </a>
            <Link
              href="/login"
              className="whitespace-nowrap text-sm font-medium text-ink transition-colors hover:text-sindoor"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="btn-sindoor whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium sm:px-4"
            >
              Start free
            </Link>
          </nav>
        </div>
        <NavRangoliUnderline />
      </header>

      <main className="flex-1">
        <HeroSection />
        <MangaloreTiles tone="dusk" />
        <MadeForSection />
        <KolamDivider bgClass="bg-khadi" />
        <StorySection />
        <KolamDivider bgClass="bg-khadi" strokeColor="#B3261E" dotColor="#E3A018" />
        <HowItWorks />
        <KolamDivider bgClass="bg-khadi-deep/30" />
        <TrustSection />
        <KolamDivider bgClass="bg-khadi" strokeColor="#0F6E6E" dotColor="#C9A227" />
        <DemoReplay />
        <KolamDivider bgClass="bg-khadi-deep/30" />
        <LandingPricing />
        <KolamDivider bgClass="bg-khadi-deep/55" strokeColor="#B3261E" dotColor="#E3A018" />
        <FinalCta />
      </main>

      <LandingFooter />
    </div>
  );
}
