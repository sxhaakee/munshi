"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export interface MarigoldPetalsProps {
  className?: string;
}

const PETALS = [
  { left: "6%", scale: 0.9, duration: 15, delay: -2, sway: 28, rotate: 160, tone: "#F28C28" },
  { left: "14%", scale: 0.72, duration: 19, delay: -9, sway: -24, rotate: -140, tone: "#E3A018" },
  { left: "23%", scale: 1.05, duration: 16.5, delay: -5, sway: 32, rotate: 190, tone: "#F28C28" },
  { left: "32%", scale: 0.8, duration: 21, delay: -14, sway: -20, rotate: -175, tone: "#D96A16" },
  { left: "41%", scale: 0.75, duration: 17.5, delay: -7, sway: 22, rotate: 145, tone: "#E3A018" },
  { left: "51%", scale: 0.95, duration: 15.8, delay: -11, sway: -30, rotate: -165, tone: "#F28C28" },
  { left: "60%", scale: 0.85, duration: 20, delay: -3, sway: 26, rotate: 175, tone: "#E3A018" },
  { left: "69%", scale: 1, duration: 16.2, delay: -13, sway: -26, rotate: -155, tone: "#D96A16" },
  { left: "78%", scale: 0.78, duration: 18.4, delay: -6, sway: 24, rotate: 165, tone: "#F28C28" },
  { left: "86%", scale: 0.92, duration: 15.2, delay: -10, sway: -28, rotate: -185, tone: "#E3A018" },
  { left: "92%", scale: 0.82, duration: 19.6, delay: -4, sway: 20, rotate: 150, tone: "#F28C28" },
  { left: "96%", scale: 0.7, duration: 17, delay: -8, sway: -18, rotate: -140, tone: "#D96A16" },
];

export function MarigoldPetals({ className = "" }: MarigoldPetalsProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(container, { display: "none" });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const petalNodes = gsap.utils.toArray<HTMLElement>("[data-marigold-petal]", container);
        const swayNodes = gsap.utils.toArray<HTMLElement>("[data-marigold-sway]", container);
        const fallMaster = gsap.timeline();
        const swayMaster = gsap.timeline();
        const fallDistance = container.offsetHeight + 80; // petals stay inside their section

        petalNodes.forEach((node, idx) => {
          const cfg = PETALS[idx % PETALS.length];
          fallMaster.fromTo(
            node,
            { y: -40, rotation: 0 },
            {
              y: fallDistance,
              rotation: cfg.rotate,
              duration: cfg.duration,
              delay: cfg.delay,
              repeat: -1,
              ease: "none",
            },
            0,
          );
        });

        swayNodes.forEach((node, idx) => {
          const cfg = PETALS[idx % PETALS.length];
          swayMaster.fromTo(
            node,
            { x: -cfg.sway * 0.5 },
            {
              x: cfg.sway * 0.5,
              duration: 3.4 + (idx % 3) * 0.7,
              delay: (idx % 4) * 0.4,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            },
            0,
          );
        });

        let isVisibleInDom = true;
        let isTabVisible = !document.hidden;

        const syncPlayback = () => {
          if (isVisibleInDom && isTabVisible) {
            fallMaster.play();
            swayMaster.play();
          } else {
            fallMaster.pause();
            swayMaster.pause();
          }
        };

        const onVisibility = () => {
          isTabVisible = document.visibilityState === "visible";
          syncPlayback();
        };
        document.addEventListener("visibilitychange", onVisibility);

        const observer = new IntersectionObserver(
          (entries) => {
            isVisibleInDom = entries[0]?.isIntersecting ?? true;
            syncPlayback();
          },
          { threshold: 0.01 },
        );
        observer.observe(container);

        return () => {
          document.removeEventListener("visibilitychange", onVisibility);
          observer.disconnect();
        };
      });
    },
    { scope: containerRef },
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-20 overflow-hidden select-none ${className}`}
    >
      {PETALS.map((petal, idx) => (
        <div
          key={idx}
          data-marigold-petal
          // phones get a third of the petals, lighter, so they never sit on top of copy
          className={`absolute -top-12 opacity-40 will-change-transform sm:opacity-60 ${idx % 3 === 0 ? "" : "max-sm:hidden"}`}
          style={{ left: petal.left }}
        >
          <div data-marigold-sway className="will-change-transform">
            <svg
              width="20"
              height="22"
              viewBox="0 0 20 22"
              fill="none"
              style={{ transform: `scale(${petal.scale})` }}
            >
              <path
                d="M10 1 C14 3, 17 8, 16 14 C15 18, 12 21, 10 21 C8 21, 5 18, 4 14 C3 8, 6 3, 10 1 Z"
                fill={petal.tone}
              />
              <path
                d="M10 3 C11.8 7, 11.8 14, 10 19"
                stroke="#B3261E"
                strokeOpacity="0.32"
                strokeWidth="0.9"
                strokeLinecap="round"
              />
              <path
                d="M7.5 3.5 L10 1 L12.5 3.5"
                stroke="#FFE084"
                strokeOpacity="0.65"
                strokeWidth="0.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}
