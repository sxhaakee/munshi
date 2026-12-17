"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { transcribeVoice } from "@/lib/api";
import { useT } from "@/lib/i18n";

const noop = () => () => {};

/**
 * Tap to speak a question (Hindi, English or Hinglish), tap again to stop. The words land in the
 * question box for the user to check before sending; nothing is sent automatically.
 */
export function VoiceButton({ onText, disabled }: { onText: (text: string) => void; disabled?: boolean }) {
  const supported = useSyncExternalStore(
    noop,
    () => typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined",
    () => false,
  );
  const { t } = useT();
  const [state, setState] = useState<"idle" | "recording" | "working">("idle");
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (!supported) return null;

  async function start() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunks.current = [];
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timer.current) clearTimeout(timer.current);
        const blob = new Blob(chunks.current, { type: rec.mimeType || "audio/webm" });
        setState("working");
        try {
          const { text } = await transcribeVoice(blob);
          if (text) onText(text);
          else setError(t("composer.voiceEmpty"));
        } catch {
          setError(t("composer.voiceError"));
        } finally {
          setState("idle");
        }
      };
      recRef.current = rec;
      rec.start();
      setState("recording");
      timer.current = setTimeout(() => rec.state === "recording" && rec.stop(), 30000); // 30 s max
    } catch {
      setError(t("composer.micPermission"));
    }
  }

  const label = state === "recording" ? t("composer.voiceStop") : state === "working" ? t("composer.listening") : t("composer.voice");

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => (state === "recording" ? recRef.current?.stop() : start())}
        disabled={disabled || state === "working"}
        aria-label={label}
        title={label}
        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-50 ${
          state === "recording"
            ? "bg-sindoor text-khadi motion-safe:animate-pulse"
            : "text-ink hover:bg-khadi-deep hover:text-sindoor"
        }`}
      >
        {state === "working" ? (
          <span className="font-mono text-xs">…</span>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
        )}
      </button>
      {error && (
        <p role="status" className="absolute bottom-full right-0 mb-2 w-56 bg-ink px-3 py-2 text-xs text-khadi">
          {error}
        </p>
      )}
    </div>
  );
}
