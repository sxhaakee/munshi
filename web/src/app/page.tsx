import { FilmSection } from "@/components/landing/FilmSection";
import Link from "next/link";
import { MangaloreTiles } from "@/components/bharat";
import {
  DynamicAmbientLayer,
  DynamicDemoReplay,
  DynamicEkDinEkDukaan,
  DynamicFinalCta,
  DynamicHowItWorks,
  DynamicKolamPath,
  DynamicLandingFooter,
  DynamicLandingPricing,
  DynamicMadeForSection,
  DynamicStorySection,
  DynamicTrustSection,
} from "@/components/landing/BelowFoldIslands";
import { HeroSection } from "@/components/landing/HeroSection";

function KolamDivider({
  bgClass = "bg-transparent",
  strokeColor = "#C9A227",
  dotColor = "#B3261E",
}: {
  bgClass?: string;
  strokeColor?: string;
  dotColor?: string;
}) {
  return (
    <div aria-hidden="true" className={`${bgClass} py-2`}>
      <DynamicKolamPath strokeColor={strokeColor} dotColor={dotColor} />
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col text-ink">
      <DynamicAmbientLayer />

      <header className="absolute inset-x-0 top-0 z-40">
        {/* no bar: a faint warm fade only, so links stay readable over the painting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgba(233,205,162,0.72)_0%,rgba(233,205,162,0.35)_55%,transparent_100%)]"
        />
        <div className="relative mx-auto flex h-[72px] max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Munshi home" className="flex items-center gap-3">
            <svg width="30" height="34" viewBox="0 0 30 34" aria-hidden="true" className="shrink-0">
              <rect x="1" y="1" width="26" height="32" fill="#B3261E" stroke="#1F1A17" strokeWidth="1.5" />
              <path d="M6 1v32" stroke="#E3A018" strokeWidth="1.2" strokeDasharray="2.4 2" />
              <rect x="10" y="7" width="13" height="17" fill="#F6EFE3" stroke="#1F1A17" strokeWidth="1" />
              <path d="M12.5 11h8M12.5 14h8M12.5 17h5" stroke="#1F1A17" strokeWidth="0.9" opacity="0.55" />
              <path d="M1 24.5h26" stroke="#E3A018" strokeWidth="1.6" />
              <circle cx="27" cy="24.5" r="2" fill="#E3A018" stroke="#1F1A17" strokeWidth="0.8" />
            </svg>
            <span className="flex flex-col">
              <span className="font-display text-[1.6rem] font-semibold leading-none tracking-tight text-ink">Munshi</span>
              <span className="mt-1 flex items-center gap-1.5 leading-none">
                <span className="font-devanagari text-[0.8rem] text-sindoor">मुंशी</span>
                <span className="hidden whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.22em] text-ink-soft sm:inline">· Hisaab-kitaab</span>
              </span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-4 sm:gap-7">
            <a href="#how-it-works" className="mast-link hidden md:inline">How it works</a>
            <a href="#trust" className="mast-link hidden md:inline">Trust</a>
            <a href="#pricing" className="mast-link hidden sm:inline">Pricing</a>
            <span aria-hidden="true" className="hidden h-6 w-px bg-ink/30 md:block" />
            <Link href="/login" className="mast-link">Sign in</Link>
            <Link href="/signup" className="btn-sindoor whitespace-nowrap px-4 py-2 text-sm font-semibold">
              Start free
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <HeroSection />
        <MangaloreTiles tone="dusk" />
        <DynamicMadeForSection />
        <KolamDivider />
        <DynamicStorySection />
        <KolamDivider strokeColor="#B3261E" dotColor="#E3A018" />
        <DynamicEkDinEkDukaan />
        <MangaloreTiles tone="light" />
        <DynamicHowItWorks />
        <KolamDivider bgClass="bg-khadi-deep/25" />
        <DynamicTrustSection />
        <KolamDivider strokeColor="#0F6E6E" dotColor="#C9A227" />
        <FilmSection />
        <DynamicDemoReplay />
        <KolamDivider bgClass="bg-khadi-deep/25" />
        <DynamicLandingPricing />
        <KolamDivider bgClass="bg-khadi-deep/40" strokeColor="#B3261E" dotColor="#E3A018" />
        <DynamicFinalCta />
      </main>

      <DynamicLandingFooter />
    </div>
  );
}
