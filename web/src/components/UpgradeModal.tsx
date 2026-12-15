"use client";

import Link from "next/link";
import { useEffect } from "react";

interface UpgradeModalProps {
  open: boolean;
  message?: string | null;
  onClose: () => void;
}

export function UpgradeModal({ open, message, onClose }: UpgradeModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[2px] border border-zari/65 bg-ivory p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center rounded-full border border-zari/50 bg-haldi/20 px-2.5 py-0.5 text-xs font-medium text-ink">
              Plan limit reached
            </span>
            <h2 id="upgrade-modal-title" className="font-display mt-2 text-xl font-semibold text-neel">
              Upgrade your Munshi plan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upgrade dialog"
            className="rounded-[2px] p-1 text-ink-soft hover:bg-khadi hover:text-ink"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="mt-3 text-sm leading-6 text-ink-soft">
          {message || "You have reached your current plan quota. Upgrade to Pro or Business to continue asking questions and uploading larger datasets."}
        </p>

        <div className="mt-4 rounded-[2px] border border-zari/45 bg-khadi/80 p-4 text-sm text-ink">
          <div className="flex items-center justify-between">
            <span className="font-medium text-neel">Pro</span>
            <span className="font-mono text-xs font-semibold text-mor">1,000 questions/mo — ₹999/mo</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="font-medium text-neel">Business</span>
            <span className="font-mono text-xs font-semibold text-mor">10,000 questions/mo — ₹4,999/mo</span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[2px] border border-zari/55 bg-ivory/70 px-4 py-2 text-sm font-medium text-ink hover:bg-khadi"
          >
            Not now
          </button>
          <Link
            href="/billing"
            className="btn-sindoor rounded-[2px] px-4 py-2 text-sm font-medium"
          >
            View billing plans
          </Link>
        </div>
      </div>
    </div>
  );
}
