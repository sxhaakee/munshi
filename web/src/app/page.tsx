import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { LandingPricing } from "@/components/LandingPricing";
import { BlockPrintBorder } from "@/components/landing/BlockPrintBorder";
import { BuiltForStrip } from "@/components/landing/BuiltForStrip";
import { DemoReplay } from "@/components/landing/DemoReplay";
import { FinalCta } from "@/components/landing/FinalCta";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { StorySection } from "@/components/landing/StorySection";
import { TrustSection } from "@/components/landing/TrustSection";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-khadi text-ink">
      <header className="sticky top-0 z-40 border-b border-zari/45 bg-khadi/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <BrandLogo />

          <nav aria-label="Primary navigation" className="flex items-center gap-4 sm:gap-6">
            <a
              href="#how-it-works"
              className="hidden text-sm font-medium text-ink-soft transition-colors hover:text-ink md:inline"
            >
              How it works
            </a>
            <a
              href="#trust"
              className="hidden text-sm font-medium text-ink-soft transition-colors hover:text-ink md:inline"
            >
              Trust
            </a>
            <a
              href="#pricing"
              className="hidden text-sm font-medium text-ink-soft transition-colors hover:text-ink sm:inline"
            >
              Pricing
            </a>
            <Link
              href="/login"
              className="text-sm font-medium text-ink transition-colors hover:text-sindoor"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="btn-sindoor rounded-xl px-4 py-2 text-sm font-medium"
            >
              Start free
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <HeroSection />
        <BuiltForStrip />
        <StorySection />
        <HowItWorks />
        <TrustSection />
        <BlockPrintBorder tone="light" />
        <DemoReplay />
        <LandingPricing />
        <FinalCta />
      </main>

      <LandingFooter />
    </div>
  );
}
