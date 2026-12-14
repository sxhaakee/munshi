"use client";

import type { ReactNode } from "react";
import { useId, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export interface TruckArtSignProps {
  title: string;
  subtitle: string;
  accent?: "sindoor" | "mor" | "marigold" | "neel";
  badge?: string;
  icon?: ReactNode;
  className?: string;
}

const ACCENT_THEMES = {
  sindoor: {
    frame: "#B3261E",
    trim: "#E3A018",
    chevronA: "#F28C28",
    chevronB: "#0F6E6E",
    badgeBg: "#B3261E",
    badgeText: "#F6EFE3",
    titleColor: "text-sindoor-deep",
  },
  mor: {
    frame: "#0F6E6E",
    trim: "#F28C28",
    chevronA: "#E3A018",
    chevronB: "#B3261E",
    badgeBg: "#0F6E6E",
    badgeText: "#FFFDF9",
    titleColor: "text-mor-deep",
  },
  marigold: {
    frame: "#C95E14",
    trim: "#0F6E6E",
    chevronA: "#E3A018",
    chevronB: "#23395B",
    badgeBg: "#E3A018",
    badgeText: "#1F1A17",
    titleColor: "text-ink",
  },
  neel: {
    frame: "#23395B",
    trim: "#E3A018",
    chevronA: "#B3261E",
    chevronB: "#F28C28",
    badgeBg: "#23395B",
    badgeText: "#FFFDF9",
    titleColor: "text-neel",
  },
} as const;

export function TruckArtSign({
  title,
  subtitle,
  accent = "sindoor",
  badge,
  icon,
  className = "",
}: TruckArtSignProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const plaqueGradId = `${uid}-sign-plaque`;
  const theme = ACCENT_THEMES[accent];

  useGSAP(
    () => {
      const board = boardRef.current;
      if (!board) {
        return;
      }

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let activeTween: gsap.core.Timeline | null = null;

        const triggerSwing = () => {
          activeTween?.kill();
          activeTween = gsap.timeline();
          activeTween
            .to(board, {
              rotation: 2.6,
              transformOrigin: "50% 6px",
              duration: 0.22,
              ease: "power2.out",
            })
            .to(board, {
              rotation: -1.9,
              duration: 0.34,
              ease: "sine.inOut",
            })
            .to(board, {
              rotation: 0.9,
              duration: 0.28,
              ease: "sine.inOut",
            })
            .to(board, {
              rotation: 0,
              duration: 0.26,
              ease: "sine.out",
            });
        };

        const onPointerEnter = (event: PointerEvent) => {
          if (event.pointerType === "touch") {
            return;
          }
          triggerSwing();
        };

        const onClick = () => {
          triggerSwing();
        };

        board.addEventListener("pointerenter", onPointerEnter);
        board.addEventListener("click", onClick);
        board.addEventListener("focusin", triggerSwing);

        return () => {
          activeTween?.kill();
          board.removeEventListener("pointerenter", onPointerEnter);
          board.removeEventListener("click", onClick);
          board.removeEventListener("focusin", triggerSwing);
        };
      });
    },
    { scope: boardRef },
  );

  return (
    <div className={`relative pt-4 ${className}`}>
      {/* Fixed forged brass nail mounted on the wall */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 z-20 -translate-x-1/2"
      >
        <div className="h-3.5 w-3.5 rounded-full border border-[#5D3E07] bg-gradient-to-br from-[#FFF1BA] via-[#DDA839] to-[#7A520B] shadow-[0_2px_3px_rgba(31,26,23,0.45)]" />
      </div>

      {/* Hanging cords + signboard swinging around the nail */}
      <div
        ref={boardRef}
        tabIndex={0}
        className="group relative cursor-default rounded-2xl focus-visible:outline-2 focus-visible:outline-haldi focus-visible:outline-offset-4 will-change-transform"
        style={{ transformOrigin: "50% 6px" }}
      >
        {/* Hanging cotton/jute cords from nail to top eyelets */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 28"
          className="pointer-events-none -mt-2.5 block h-7 w-full overflow-visible"
          fill="none"
        >
          <path
            d="M130 2 L40 26 M130 2 L220 26"
            stroke="#8C6233"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="40" cy="26" r="3.5" fill="#DDA839" stroke="#5D3E07" strokeWidth="1" />
          <circle cx="220" cy="26" r="3.5" fill="#DDA839" stroke="#5D3E07" strokeWidth="1" />
        </svg>

        {/* Painted signboard body */}
        <article
          className="relative overflow-hidden rounded-2xl p-2 shadow-[0_14px_30px_-14px_rgba(31,26,23,0.34)] transition-shadow duration-200 group-hover:shadow-[0_20px_36px_-14px_rgba(31,26,23,0.4)]"
          style={{ backgroundColor: theme.frame }}
        >
          {/* Truck-art decorative border SVG (chevrons, scallops, corner flowers) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 260 190"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
          >
            <defs>
              <linearGradient id={plaqueGradId} x1="0" y1="0" x2="260" y2="190" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFDF9" />
                <stop offset="100%" stopColor="#F6EFE3" />
              </linearGradient>
            </defs>

            {/* Top & bottom bright chevron bands */}
            {Array.from({ length: 13 }, (_, idx) => {
              const x = idx * 20;
              return (
                <g key={idx}>
                  <polygon
                    points={`${x},0 ${x + 10},8 ${x + 20},0`}
                    fill={idx % 2 === 0 ? theme.chevronA : theme.chevronB}
                  />
                  <polygon
                    points={`${x},190 ${x + 10},182 ${x + 20},190`}
                    fill={idx % 2 === 0 ? theme.chevronB : theme.chevronA}
                  />
                </g>
              );
            })}

            {/* Inner painted enamel plaque with scalloped corners */}
            <rect
              x="9"
              y="9"
              width="242"
              height="172"
              rx="10"
              fill={`url(#${plaqueGradId})`}
              stroke={theme.trim}
              strokeWidth="2.2"
            />

            {/* Hand-painted inner pinstripe */}
            <rect
              x="14"
              y="14"
              width="232"
              height="162"
              rx="7"
              stroke={theme.frame}
              strokeOpacity="0.32"
              strokeWidth="1"
              strokeDasharray="4 3"
            />

            {/* Four corner folk-art flower rosettes */}
            {[
              [22, 22],
              [238, 22],
              [22, 168],
              [238, 168],
            ].map(([fx, fy]) => (
              <g key={`${fx}-${fy}`} transform={`translate(${fx}, ${fy})`}>
                <circle cx="0" cy="-4" r="2.3" fill={theme.chevronA} />
                <circle cx="4" cy="0" r="2.3" fill={theme.chevronB} />
                <circle cx="0" cy="4" r="2.3" fill={theme.chevronA} />
                <circle cx="-4" cy="0" r="2.3" fill={theme.chevronB} />
                <circle cx="0" cy="0" r="2.1" fill="#FFFDF9" stroke={theme.frame} strokeWidth="0.9" />
              </g>
            ))}
          </svg>

          {/* Real accessible HTML text plaque */}
          <div className="relative z-10 flex min-h-[156px] flex-col justify-between px-4 py-4">
            <div className="flex items-center justify-between gap-2">
              {icon ? (
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-zari/60 bg-khadi text-ink shadow-2xs"
                >
                  {icon}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: theme.trim }}
                />
              )}

              {badge && (
                <span
                  className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
                  style={{
                    backgroundColor: theme.badgeBg,
                    color: theme.badgeText,
                  }}
                >
                  {badge}
                </span>
              )}
            </div>

            <div className="mt-4">
              <h3 className={`font-display text-lg font-bold tracking-tight ${theme.titleColor}`}>
                {title}
              </h3>
              <p className="mt-1 text-xs leading-5 text-ink-soft">
                {subtitle}
              </p>
            </div>

            {/* Scalloped decorative bottom rule */}
            <div aria-hidden="true" className="mt-3 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: theme.chevronA }} />
              <span className="h-0.5 flex-1 rounded-full bg-zari/50" />
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: theme.chevronB }} />
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
