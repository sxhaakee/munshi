"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/** Cut-out poses of the Munshi ji character (gouache illustrations, transparent WebP). */
const POSES = {
  namaste: { src: "/landing/v3/munshi-namaste.webp", w: 407, h: 1206, grounded: true },
  pointing: { src: "/landing/v3/munshi-pointing.webp", w: 900, h: 1186, grounded: false },
  keys: { src: "/landing/v3/munshi-keys.webp", w: 900, h: 935, grounded: false },
  stamp: { src: "/landing/v3/munshi-stamp.webp", w: 900, h: 879, grounded: false },
  chai: { src: "/landing/v3/munshi-chai.webp", w: 662, h: 1242, grounded: true },
  night: { src: "/landing/v3/munshi-night.webp", w: 900, h: 889, grounded: false },
} as const;

export type MunshiPose = keyof typeof POSES;

type Props = {
  pose: MunshiPose;
  /** Accessible description of what he is doing. */
  alt: string;
  /** Short line in a speech bubble (Hinglish, warm). */
  say?: string;
  /** Which side the bubble sits on. */
  bubbleSide?: "left" | "right";
  /** Tailwind width classes for the figure, e.g. "w-40 sm:w-56". */
  className?: string;
  /** Direction he enters from. */
  from?: "below" | "left" | "right";
  /** Scroll-linked drift (fraction of his height), handled by ScrollMotion; 0 = none. */
  parallax?: number;
  /** Called with the timeline position when the entrance finishes (to sync other effects). */
  onEntered?: () => void;
};

export function MunshiJi({ pose, alt, say, bubbleSide = "right", className = "w-48", from = "below", onEntered, parallax = 0 }: Props) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const p = POSES[pose];

  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const fig = root.querySelector("[data-figure]");
        const shadow = root.querySelector("[data-shadow]");
        const bubble = root.querySelector("[data-bubble]");
        const start = from === "below" ? { y: 28 } : { x: from === "left" ? -36 : 36 };

        const tl = gsap.timeline({
          scrollTrigger: { trigger: root, start: "top 85%", once: true },
          onComplete: () => onEntered?.(),
        });
        tl.from(fig, { ...start, opacity: 0, duration: 0.8, ease: "power3.out" });
        if (shadow) tl.from(shadow, { scaleX: 0.3, opacity: 0, duration: 0.6, ease: "power2.out" }, "<0.2");
        if (bubble) {
          tl.from(bubble, { scale: 0.6, opacity: 0, y: 10, duration: 0.5, ease: "back.out(2)", transformOrigin: bubbleSide === "right" ? "0% 100%" : "100% 100%" }, "-=0.25");
        }

        // idle "breathing": gentle bob and sway, only while on screen
        const idle = gsap.timeline({ repeat: -1, yoyo: true, paused: true, defaults: { ease: "sine.inOut", duration: 3.4 } });
        idle.to(fig, { y: -2, scale: 1.006, transformOrigin: "50% 100%" }, 0); // a breath, not a float
        if (shadow) idle.to(shadow, { scaleX: 0.97, opacity: 0.9 }, 0);
        tl.call(() => idle.play());

        const io = new IntersectionObserver(([e]) => (e.isIntersecting ? idle.resume() : idle.pause()));
        io.observe(root);
        return () => {
          io.disconnect();
          idle.kill();
        };
      });
    },
    { scope: scopeRef },
  );

  return (
    <div ref={scopeRef} data-parallax={parallax || undefined} className={`relative ${className}`}>
      {say && (
        <div
          data-bubble
          className={`absolute -top-2 z-10 w-max max-w-[15rem] -translate-y-full ledger-slip px-3.5 py-2 font-display text-sm italic leading-snug text-neel sm:text-base ${
            bubbleSide === "right" ? "left-1/2 -rotate-1" : "right-1/2 rotate-1"
          }`}
        >
          {say}
        </div>
      )}
      <div data-figure className="relative will-change-transform">
        <Image src={p.src} alt={alt} width={p.w} height={p.h} sizes="(max-width: 640px) 50vw, 320px" className="h-auto w-full select-none" draggable={false} />
      </div>
      {p.grounded && (
        <div
          data-shadow
          aria-hidden="true"
          className="mx-auto -mt-3 h-4 w-3/4 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(31,26,23,0.28),transparent_70%)]"
        />
      )}
    </div>
  );
}
