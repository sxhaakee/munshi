import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { LandingPricing } from "@/components/LandingPricing";

const FEATURES = [
  {
    title: "Plain-English answers",
    description:
      "Ask questions like you would ask your finance clerk—about cities, products, returns, or monthly margins—without writing formulas.",
  },
  {
    title: "Charts and SQL you can check",
    description:
      "Every answer comes with an interactive chart, the exact read-only SQL query Munshi ran, and the underlying rows so you can verify every figure.",
  },
  {
    title: "Private by design: read-only, PII-masked, every step logged",
    description:
      "Customer emails, phone numbers, Aadhaar, and PAN are masked from the AI. Queries run in read-only mode with every agent step recorded.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <BrandLogo />
          <nav className="flex items-center gap-3 sm:gap-5">
            <a
              href="#pricing"
              className="hidden text-sm font-medium text-stone-600 hover:text-stone-900 sm:inline"
            >
              Pricing
            </a>
            <Link
              href="/login"
              className="text-sm font-medium text-stone-700 hover:text-stone-900"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="border-b border-stone-200 bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="max-w-3xl">
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                AI data analyst for Indian SMBs
              </span>
              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
                Ask your business data anything.
              </h1>
              <p className="mt-5 text-lg leading-8 text-stone-600">
                Upload your sales sheet. Ask in plain English. Get the number, the chart, and the
                SQL, with your customers&apos; personal data never shown to the AI.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
                >
                  Start free — 50 questions/mo
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
                >
                  Sign in to workspace
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-stone-200 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="grid gap-6 md:grid-cols-3">
              {FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-xl border border-stone-200 bg-white p-6"
                >
                  <div className="mb-4 h-2 w-8 rounded-full bg-emerald-600" />
                  <h2 className="text-base font-semibold text-stone-900">
                    {feature.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-6 text-stone-600">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <LandingPricing />

        <section className="border-t border-stone-200 bg-white py-14">
          <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-xl font-semibold text-stone-900">
                Ready to interrogate your spreadsheets?
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                Upload a CSV or Excel sheet or explore with the built-in retail demo dataset.
              </p>
            </div>
            <Link
              href="/signup"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
            >
              Create free account
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-stone-50 py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 text-sm text-stone-500 sm:flex-row sm:px-6">
          <span>Munshi</span>
          <span>Made in Mangaluru</span>
        </div>
      </footer>
    </div>
  );
}
