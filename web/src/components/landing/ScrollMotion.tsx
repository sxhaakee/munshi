"use client";

import { useEffect } from "react";
import { ScrollTrigger, SplitText, gsap } from "@/lib/gsap";

/**
 * One scroll-motion system for the landing page, driven by data attributes so each section only
 * declares intent. Everything is tied to scrolling (nothing moves on its own), runs once per
 * element, halves its travel on phones, and is skipped entirely for prefers-reduced-motion.
 *
 *   data-motion="heading"   lines rise out of a mask as the heading enters
 *   data-motion="rise"      fades up; data-motion-delay="0.1" to stagger siblings
 *   data-motion="wipe"      image uncovers from a clipped frame while it scrolls in, photo settles
 *   data-motion="zoom"      frame grows to full size as it scrolls up (video, demo window)
 *   data-parallax="0.1"     drifts against the scroll by ±10% of its height
 *
 * Sections below the fold load lazily, so new elements are picked up as they mount.
 */
export function ScrollMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const phone = window.matchMedia("(max-width: 767px)").matches;
    const bound = new WeakSet<Element>();
    const ctx = gsap.context(() => {});
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;

    const bindOne = (el: HTMLElement) => {
      const kind = el.dataset.motion;
      if (kind === "heading") {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 112,
              duration: 1,
              ease: "expo.out",
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }),
        });
      } else if (kind === "rise") {
        gsap.from(el, {
          y: phone ? 22 : 36,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          delay: Number(el.dataset.motionDelay ?? 0),
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      } else if (kind === "wipe") {
        const trigger = { trigger: el, start: "top 95%", end: "top 40%", scrub: 0.6 };
        gsap.fromTo(
          el,
          { clipPath: phone ? "inset(6% 4% 6% 4%)" : "inset(14% 10% 14% 10%)" },
          { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: trigger },
        );
        const img = el.querySelector("img");
        if (img) gsap.fromTo(img, { scale: 1.16 }, { scale: 1, ease: "none", scrollTrigger: trigger });
      } else if (kind === "zoom") {
        gsap.fromTo(
          el,
          { scale: phone ? 0.94 : 0.86, transformOrigin: "50% 100%" },
          { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 30%", scrub: 0.6 } },
        );
      }

      const speed = Number(el.dataset.parallax);
      if (speed) {
        const travel = speed * (phone ? 50 : 100);
        gsap.fromTo(
          el,
          { yPercent: travel },
          {
            yPercent: -travel,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      }
    };

    const scan = () => {
      let added = false;
      ctx.add(() => {
        document.querySelectorAll<HTMLElement>("[data-motion], [data-parallax]").forEach((el) => {
          if (bound.has(el)) return;
          bound.add(el);
          bindOne(el);
          added = true;
        });
      });
      if (added) {
        clearTimeout(refreshTimer);
        refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 200);
      }
    };

    scan();
    const observer = new MutationObserver(() => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(scan, 120);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, []);

  return null;
}
