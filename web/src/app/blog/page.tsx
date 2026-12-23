import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { POSTS } from "@/content/posts";
import { SITE } from "@/lib/site";

const title = "Blog: sales analysis for Indian shops";
const description =
  "Practical guides for kirana owners, retailers and D2C brands: analyse sales sheets without formulas, protect customer data, and find what really sells.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog" },
  openGraph: { type: "website", url: "/blog", siteName: SITE.name, locale: "en_IN", title, description, images: [SITE.ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [SITE.ogImage] },
};

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function BlogIndex() {
  return (
    <div className="min-h-screen bg-khadi">
      <header className="mx-auto flex max-w-4xl items-center justify-between px-5 py-6 sm:px-6">
        <BrandLogo />
        <Link href="/signup" className="btn-sindoor px-4 py-2 text-sm font-semibold">
          Start free
        </Link>
      </header>
      <main className="mx-auto max-w-4xl px-5 pb-20 sm:px-6">
        <p className="eyebrow mt-6">Bahi-khata notes</p>
        <h1 className="font-display mt-3 text-4xl font-semibold tracking-tight text-neel sm:text-5xl">
          Know your numbers, the easy way.
        </h1>
        <p className="mt-3 max-w-2xl text-lg leading-8 text-ink-soft">
          Short, practical guides for shop owners, retailers and D2C brands across India.
        </p>
        <ul className="mt-10 space-y-6">
          {POSTS.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`} className="ledger-card group block px-5 py-6 sm:px-8">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-ink-soft">
                  {fmt(p.date)} · {p.readMinutes} min read
                </p>
                <h2 className="font-display mt-2 text-2xl font-semibold leading-snug text-neel group-hover:text-sindoor">
                  {p.title}
                </h2>
                <p className="mt-2 leading-7 text-ink-soft">{p.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
