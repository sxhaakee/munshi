"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * The 22 s Remotion brand film (video/). Loads only when near the viewport, plays muted and
 * looped inline; under prefers-reduced-motion it shows the poster and waits for a click.
 */
export function FilmSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
  const [playing, setPlaying] = useState(false);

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

  const playManually = () => {
    videoRef.current?.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };

  return (
    <section aria-labelledby="film-heading" className="px-6 py-20 md:py-28">
      <div className="mx-auto max-w-6xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--sindoor)]">22 seconds · बाईस सेकंड</p>
        <h2 id="film-heading" className="mt-3 font-serif text-3xl text-[var(--ink)] md:text-5xl">
          Watch your munshi work.
        </h2>
        <div className="relative mt-8 overflow-hidden rounded-[2px] border border-[var(--zari)]/60 bg-[var(--ink)] shadow-[0_30px_80px_rgba(31,26,23,0.18)]">
          <div className="relative aspect-video w-full">
            <video
              ref={videoRef}
              className="absolute inset-0 h-full w-full object-cover"
              poster="/landing/film/film-poster.jpg"
              muted
              loop
              playsInline
              preload="none"
              aria-label="Munshi product film: a question in Hinglish becomes a checked SQL query and a chart"
              controls={reduced}
            >
              <source src="/landing/film/film-web.webm" type="video/webm" />
              <source src="/landing/film/film-web.mp4" type="video/mp4" />
            </video>
            {!playing && !reduced && (
              <button
                type="button"
                onClick={playManually}
                className="absolute inset-0 flex items-center justify-center bg-black/10"
                aria-label="Play the film"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--sindoor)] text-[var(--khadi)] shadow-lg">
                  ▶
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
