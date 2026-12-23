import { FilmSection } from "@/components/landing/FilmSection";
import { MangaloreTiles } from "@/components/bharat";
import {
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
import { GuidesSection } from "@/components/landing/GuidesSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { Masthead } from "@/components/landing/Masthead";
import { ScrollMotion } from "@/components/landing/ScrollMotion";
import { SITE } from "@/lib/site";

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    // tells Google which site name to show in results
    { "@type": "WebSite", name: SITE.name, alternateName: ["Munshi AI", "munshi.shop"], url: `${SITE.url}/`, inLanguage: "en-IN" },
    {
      "@type": "SoftwareApplication",
      name: SITE.name,
      url: SITE.url,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description: SITE.description,
      inLanguage: ["en-IN", "hi-IN"],
      offers: [
        { "@type": "Offer", name: "Free", price: "0", priceCurrency: "INR" },
        { "@type": "Offer", name: "Pro", price: "999", priceCurrency: "INR" },
        { "@type": "Offer", name: "Business", price: "4999", priceCurrency: "INR" },
      ],
      author: { "@type": "Person", name: SITE.author.name, url: SITE.author.url },
    },
    {
      "@type": "Organization",
      name: SITE.name,
      url: SITE.url,
      logo: `${SITE.url}/icons/icon-512.png`,
      founder: { "@type": "Person", name: SITE.author.name, url: SITE.author.url },
    },
  ],
};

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
      />

      <Masthead />
      <ScrollMotion />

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
        <GuidesSection />
        <KolamDivider bgClass="bg-khadi-deep/40" strokeColor="#B3261E" dotColor="#E3A018" />
        <DynamicFinalCta />
      </main>

      <DynamicLandingFooter />
    </div>
  );
}
