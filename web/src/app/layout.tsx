import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/site";
import {
  Fraunces,
  Inter,
  JetBrains_Mono,
  Noto_Serif_Bengali,
  Noto_Serif_Kannada,
  Noto_Serif_Tamil,
  Tiro_Devanagari_Hindi,
} from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ServiceWorker } from "@/components/InstallApp";
import { LanguageProvider } from "@/lib/i18n";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const tiroDevanagari = Tiro_Devanagari_Hindi({
  variable: "--font-devanagari",
  weight: "400",
  subsets: ["devanagari", "latin"],
  display: "swap",
});

const notoKannada = Noto_Serif_Kannada({
  variable: "--font-kannada",
  subsets: ["kannada"],
  display: "swap",
});

const notoTamil = Noto_Serif_Tamil({
  variable: "--font-tamil",
  subsets: ["tamil"],
  display: "swap",
});

const notoBengali = Noto_Serif_Bengali({
  variable: "--font-bengali",
  subsets: ["bengali"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: "%s · Munshi" },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [...SITE.keywords],
  authors: [{ name: SITE.author.name, url: SITE.author.url }],
  creator: SITE.author.name,
  publisher: SITE.author.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE.url,
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  category: "business",
  appleWebApp: { capable: true, title: "Munshi", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#F3E9D7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${tiroDevanagari.variable} ${notoKannada.variable} ${notoTamil.variable} ${notoBengali.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="relative min-h-full bg-khadi text-ink flex flex-col selection:bg-haldi/35 selection:text-ink">
        <LanguageProvider>{children}</LanguageProvider>
        {/* cookieless page-view analytics and real-user speed metrics (free on Vercel Hobby) */}
        <ServiceWorker />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
