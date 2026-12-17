"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * The 51 s Munshi promo (video/promo, HyperFrames, Hindi voiceover, English captions burned in).
 * Loads only when near the viewport and plays muted inline (browsers block autoplay with sound);
 * "Sound on" restarts it from the top with Munshi ji's voice. Under prefers-reduced-motion it
 * shows the poster with native controls.
 */
export function FilmSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduced) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.preload = "auto";
          video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
        } else {
          video.pause();
        }
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [reduced]);

  const play = () => {
    videoRef.current?.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted) {
      video.muted = false;
      video.currentTime = 0; // hear it from the hook
      setMuted(false);
      play();
    } else {
      video.muted = true;
      setMuted(true);
    }
  };

  return (
    <section aria-labelledby="film-heading" className="px-5 py-20 sm:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <p className="eyebrow">51 seconds · इक्यावन सेकंड</p>
        <h2 id="film-heading" data-motion="heading" className="font-display mt-3 text-3xl font-semibold tracking-tight text-neel md:text-5xl">
          Watch your munshi work.
        </h2>
        <p data-motion="rise" data-motion-delay="0.15" className="mt-3 max-w-xl text-base leading-7 text-ink-soft">
          A question in Hindi, a checked answer with the chart and the SQL, and your customers&apos; personal data kept
          out of sight. Turn the sound on to hear Munshi ji.
        </p>
        <div data-motion="zoom" className="relative mt-8 overflow-hidden border border-ink/70 bg-ink shadow-[0_24px_48px_-28px_rgba(31,26,23,0.5)]">
          <div className="relative aspect-video w-full">
            <video
              ref={videoRef}
              className="absolute inset-0 h-full w-full object-cover"
              poster="/landing/film/promo-poster.jpg"
              muted
              loop
              playsInline
              preload="none"
              aria-label="Munshi promo film in Hindi with English captions: a spreadsheet question answered with a chart and SQL, with personal data hidden from the AI"
              controls={reduced}
            >
              <source src="/landing/film/promo-720.webm" type="video/webm" />
              <source src="/landing/film/promo-720.mp4" type="video/mp4" />
            </video>

            {!playing && !reduced && (
              <button
                type="button"
                onClick={play}
                className="absolute inset-0 flex items-center justify-center bg-black/10"
                aria-label="Play the film"
              >
                <span className="flex h-16 w-16 items-center justify-center bg-sindoor text-xl text-khadi ring-1 ring-haldi/60">
                  ▶
                </span>
              </button>
            )}

            {!reduced && (
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={!muted}
                className="btn-sindoor absolute bottom-4 right-4 z-10 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold sm:bottom-5 sm:right-5"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M11 5 6 9H2v6h4l5 4V5z" />
                  {muted ? <path d="m23 9-6 6M17 9l6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />}
                </svg>
                {muted ? "Sound on" : "Mute"}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
