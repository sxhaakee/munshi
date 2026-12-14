"use client";

import { useRef } from "react";
import { MarigoldPetals } from "@/components/bharat";
import { gsap, useGSAP } from "@/lib/gsap";

export function AmbientLayer() {
  const glowScopeRef = useRef<HTMLDivElement>(null);
  const glowOrbRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const orb = glowOrbRef.current;
      if (!orb) {
        return;
      }

      const mm = gsap.matchMedia();
      mm.add(
        "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
        () => {
          gsap.set(orb, { xPercent: -50, yPercent: -50, opacity: 0 });
          const xTo = gsap.quickTo(orb, "x", { duration: 0.42, ease: "power3.out" });
          const yTo = gsap.quickTo(orb, "y", { duration: 0.42, ease: "power3.out" });
          let active = false;

          const onPointerMove = (event: PointerEvent) => {
            if (event.pointerType === "touch") {
              return;
            }
            if (!active) {
              active = true;
              gsap.to(orb, { opacity: 1, duration: 0.3, ease: "power2.out" });
            }
            xTo(event.clientX);
            yTo(event.clientY);
          };

          const onPointerLeave = () => {
            active = false;
            gsap.to(orb, { opacity: 0, duration: 0.35, ease: "power2.out" });
          };

          window.addEventListener("pointermove", onPointerMove, { passive: true });
          document.documentElement.addEventListener("mouseleave", onPointerLeave);

          return () => {
            window.removeEventListener("pointermove", onPointerMove);
            document.documentElement.removeEventListener("mouseleave", onPointerLeave);
          };
        },
      );
    },
    { scope: glowScopeRef },
  );

  return (
    <>
      <MarigoldPetals />
      <div
        ref={glowScopeRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden select-none"
      >
        <div
          ref={glowOrbRef}
          className="h-[340px] w-[340px] rounded-full opacity-0 mix-blend-soft-light will-change-transform"
          style={{
            background:
              "radial-gradient(circle, rgba(255, 224, 130, 0.55) 0%, rgba(242, 140, 40, 0.28) 38%, rgba(242, 140, 40, 0) 70%)",
          }}
        />
      </div>
    </>
  );
}
