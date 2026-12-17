"use client";

import Image from "next/image";
import { LanguagePicker, useT } from "@/lib/i18n";
import { BrandLogo } from "../BrandLogo";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

/**
 * Two-page spread for every auth screen. Left page (desktop): the kirana counter at dusk with
 * Munshi ji greeting and a real question/answer slip. Right page: the form on ledger paper.
 * On phones the photo becomes a short banner and the form sheet overlaps it.
 */
export function AuthShell({ eyebrow, title, subtitle, children }: AuthShellProps) {
  const { t } = useT();
  return (
    <div className="min-h-[100svh] bg-khadi lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* ---------- left page: shop + Munshi ji ---------- */}
      <aside className="relative h-52 overflow-hidden bg-ink sm:h-64 lg:sticky lg:top-0 lg:h-[100svh]">
        <Image
          src="/landing/kirana-dusk.webp"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="object-cover object-[70%_40%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(31,26,23,0.55)_0%,rgba(31,26,23,0.15)_38%,rgba(31,26,23,0.78)_100%)] lg:bg-[linear-gradient(100deg,rgba(31,26,23,0.82)_0%,rgba(31,26,23,0.45)_48%,rgba(31,26,23,0.2)_100%)]"
        />

        <div className="absolute left-5 top-5 sm:left-8 sm:top-7 lg:left-12 lg:top-10">
          <BrandLogo variant="dark" />
        </div>

        {/* desktop copy */}
        <div className="absolute left-12 bottom-14 hidden max-w-[21rem] lg:block xl:max-w-md">
          <p className="font-devanagari text-5xl leading-tight text-haldi">नमस्ते।</p>
          <p className="font-display mt-3 text-[1.7rem] font-semibold leading-snug text-khadi xl:text-3xl">
            Your shop&apos;s munshi has the ledger open and the chai ready.
          </p>

          <figure className="ledger-slip mt-8 max-w-[19rem] -rotate-1 xl:max-w-sm p-4 text-ink">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-sindoor">You ask</p>
            <p className="mt-1 text-[0.95rem]">Sabse zyada bikri kis sheher mein hui?</p>
            <div className="my-3 border-t border-dashed border-ink/30" />
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-mor">Munshi answers</p>
            <p className="mt-1 text-[0.95rem]">
              Bengaluru, <strong className="font-semibold">₹3,24,042</strong> this year. Chart and SQL attached.
            </p>
          </figure>

          <ul className="mt-8 space-y-2 text-sm text-khadi/85">
            <li>✦ Customer names and phone numbers stay hidden from the AI</li>
            <li>✦ Every number checked against your own sheet</li>
            <li>✦ Hindi, English or Hinglish, as you like</li>
          </ul>
        </div>

        {/* Munshi ji greets from the edge of the page */}
        <div className="pointer-events-none absolute bottom-0 right-4 w-16 sm:right-10 sm:w-20 lg:right-6 lg:w-32 xl:w-44 2xl:w-52">
          <Image
            src="/landing/v3/munshi-namaste.webp"
            alt="Munshi ji greeting you with a namaste"
            width={407}
            height={1206}
            priority
            className="h-auto w-full translate-y-[38%] drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)] lg:translate-y-[6%]"
          />
        </div>
      </aside>

      {/* ---------- right page: the form ---------- */}
      <main className="relative -mt-8 px-4 pb-14 sm:-mt-10 sm:px-6 lg:mt-0 lg:flex lg:flex-col lg:items-center lg:justify-center lg:px-12 lg:py-16">
        <div className="mx-auto mb-3 flex w-full max-w-[27rem] justify-end">
          <LanguagePicker className="rounded-[6px] bg-ivory/80 px-2 py-1 backdrop-blur" />
        </div>
        <div className="ledger-card mx-auto w-full max-w-[27rem] px-5 py-8 sm:px-8 sm:py-10">
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="font-display mt-3 text-[1.85rem] font-semibold leading-tight tracking-tight text-neel sm:text-[2.1rem]">
            {title}
          </h1>
          <p className="mt-2 text-[0.95rem] leading-6 text-ink-soft">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </div>
        <p className="mx-auto mt-6 max-w-[27rem] text-center text-xs text-ink-soft">
          {t("auth.madeBy")}{" "}
          <a className="link-haldi" href="https://shakeebportfolio.vercel.app" target="_blank" rel="noreferrer">
            Mohammed Shakeeb
          </a>
        </p>
      </main>
    </div>
  );
}
