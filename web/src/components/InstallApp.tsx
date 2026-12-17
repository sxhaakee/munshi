"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const noop = () => () => {};

/** Registers the service worker once (installability + offline page). */
export function ServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}

/**
 * "Install app" for the workspace: the native prompt where the browser offers one (Android,
 * desktop Chrome/Edge), and two-step instructions on iPhone where Safari has no prompt.
 * Hidden once Munshi is running as an installed app.
 */
export function InstallApp({ className = "" }: { className?: string }) {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const env = useSyncExternalStore(
    noop,
    () => {
      const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
      const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      return standalone ? "installed" : ios ? "ios" : "other";
    },
    () => "installed",
  );

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (env === "installed" || (env === "other" && !deferred)) return null;

  async function install() {
    if (deferred) {
      await deferred.prompt();
      await deferred.userChoice;
      setDeferred(null);
    } else {
      setShowIosHelp((v) => !v);
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={install}
        className="inline-flex w-full items-center justify-center gap-2 rounded-[2px] border border-neel/40 bg-ivory px-3 py-2 text-xs font-medium text-neel transition-colors hover:border-neel"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/munshi-face-64.png" alt="" width={18} height={18} className="rounded-full" />
        Install Munshi app
      </button>
      {showIosHelp && (
        <p className="mt-2 text-xs leading-5 text-ink-soft">
          In Safari, tap <strong>Share</strong> (the square with an arrow), then <strong>Add to Home Screen</strong>.
          Munshi ji will sit on your home screen like any app.
        </p>
      )}
    </div>
  );
}
