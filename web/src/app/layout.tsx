import type { Metadata } from "next";
import {
  Fraunces,
  Inter,
  JetBrains_Mono,
  Noto_Serif_Bengali,
  Noto_Serif_Kannada,
  Noto_Serif_Tamil,
  Tiro_Devanagari_Hindi,
} from "next/font/google";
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
  title: "Munshi — From bahi-khata to AI",
  description:
    "Upload your sales sheet. Ask in plain English, Hindi or Hinglish. Get the number, the chart, and the SQL, with your customers' personal data never shown to the AI.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${tiroDevanagari.variable} ${notoKannada.variable} ${notoTamil.variable} ${notoBengali.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="relative min-h-full bg-khadi text-ink flex flex-col selection:bg-haldi/35 selection:text-ink">
        {children}
      </body>
    </html>
  );
}
