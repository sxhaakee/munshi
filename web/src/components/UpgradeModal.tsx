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
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              Plan limit reached
            </span>
            <h2 id="upgrade-modal-title" className="mt-2 text-lg font-semibold text-stone-900">
              Upgrade your Munshi plan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upgrade dialog"
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="mt-3 text-sm leading-6 text-stone-600">
          {message || "You have reached your current plan quota. Upgrade to Pro or Business to continue asking questions and uploading larger datasets."}
        </p>

        <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-700">
          <div className="flex items-center justify-between">
            <span className="font-medium text-stone-900">Pro</span>
            <span className="font-medium text-emerald-700">1,000 questions/mo — ₹999/mo</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="font-medium text-stone-900">Business</span>
            <span className="font-medium text-emerald-700">10,000 questions/mo — ₹4,999/mo</span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            Not now
          </button>
          <Link
            href="/billing"
            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            View billing plans
          </Link>
        </div>
      </div>
    </div>
  );
}
