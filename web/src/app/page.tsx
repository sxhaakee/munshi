import { FilmSection } from "@/components/landing/FilmSection";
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
import { Masthead } from "@/components/landing/Masthead";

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

      <Masthead />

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
