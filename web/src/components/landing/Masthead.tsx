"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Masthead: no bar at the top of the page (items sit on the hero painting).
 * Scrolling down hides it; scrolling up brings it back on a translucent khadi tint so it
 * stays readable over any section.
 */
export function Masthead() {
  const [atTop, setAtTop] = useState(true);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setAtTop(y < 24);
        if (y > 140 && y > last + 4) setHidden(true); // going down
        else if (y < last - 4 || y < 140) setHidden(false); // going up
        last = y;
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow] duration-300 ease-out motion-reduce:transition-none ${
        hidden ? "-translate-y-full" : "translate-y-0"
      } ${
        atTop
          ? "bg-transparent"
          : "bg-[rgba(240,228,206,0.86)] shadow-[0_1px_0_rgba(31,26,23,0.18)] backdrop-blur-md"
      }`}
    >
      {/* at the top: a faint warm fade only, so links stay readable over the painting */}
      {atTop && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[linear-gradient(180deg,rgba(233,205,162,0.7)_0%,rgba(233,205,162,0.32)_55%,transparent_100%)]"
        />
      )}
      <div
        className={`relative mx-auto flex max-w-6xl items-center justify-between px-5 transition-[height] duration-300 sm:px-6 ${
          atTop ? "h-[84px] pt-3 sm:h-[96px] sm:pt-4" : "h-[68px] sm:h-[74px]"
        }`}
      >
        <Link href="/" aria-label="Munshi home" className="flex items-center gap-3">
          <svg viewBox="0 0 30 34" aria-hidden="true" className="h-8 w-7 shrink-0 sm:h-10 sm:w-9">
            <rect x="1" y="1" width="26" height="32" fill="#B3261E" stroke="#1F1A17" strokeWidth="1.5" />
            <path d="M6 1v32" stroke="#E3A018" strokeWidth="1.2" strokeDasharray="2.4 2" />
            <rect x="10" y="7" width="13" height="17" fill="#F6EFE3" stroke="#1F1A17" strokeWidth="1" />
            <path d="M12.5 11h8M12.5 14h8M12.5 17h5" stroke="#1F1A17" strokeWidth="0.9" opacity="0.55" />
            <path d="M1 24.5h26" stroke="#E3A018" strokeWidth="1.6" />
            <circle cx="27" cy="24.5" r="2" fill="#E3A018" stroke="#1F1A17" strokeWidth="0.8" />
          </svg>
          <span className="flex flex-col">
            <span className="font-display text-[1.5rem] font-semibold leading-none tracking-tight text-ink sm:text-[1.95rem]">
              Munshi
            </span>
            <span className="mt-1 flex items-center gap-1.5 leading-none">
              <span className="font-devanagari text-[0.85rem] text-sindoor sm:text-[0.95rem]">मुंशी</span>
              <span className="hidden whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.22em] text-ink-soft sm:inline">
                · Hisaab-kitaab
              </span>
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-3 sm:gap-8">
          <a href="#how-it-works" className="mast-link hidden lg:inline">How it works</a>
          <a href="#trust" className="mast-link hidden lg:inline">Trust</a>
          <a href="#pricing" className="mast-link hidden md:inline">Pricing</a>
          <span aria-hidden="true" className="hidden h-7 w-px bg-ink/30 md:block" />
          <Link href="/login" className="mast-link">Sign in</Link>
          <Link href="/signup" className="btn-sindoor whitespace-nowrap px-3.5 py-2.5 text-sm font-semibold sm:px-5 sm:text-[0.95rem]">
            Start free
          </Link>
        </nav>
      </div>
    </header>
  );
}
