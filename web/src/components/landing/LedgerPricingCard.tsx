import Link from "next/link";
import { formatInr, formatNumber } from "@/lib/plans";
import type { Plan } from "@/lib/types";

interface LedgerPricingCardProps {
  plan: Plan;
  highlighted?: boolean;
}

export function LedgerPricingCard({
  plan,
  highlighted = false,
}: LedgerPricingCardProps) {
  const borderColor = highlighted ? "#C9A227" : "rgba(201, 162, 39, 0.55)";

  return (
    <article
      data-pricing-card
      className="relative flex flex-col drop-shadow-[0_12px_28px_rgba(31,26,23,0.08)]"
    >
      {/* Torn / deckled top ledger edge (inline SVG silhouette) */}
      <svg
        viewBox="0 0 320 14"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="block h-3.5 w-full shrink-0"
      >
        <path
          d="M0 14 L0 9 L14 4 L29 10 L44 3 L61 9 L78 4 L96 10 L114 3 L132 9 L150 4 L168 10 L185 3 L204 9 L222 4 L240 10 L258 3 L276 9 L294 4 L309 9 L320 6 L320 14 Z"
          fill="#FBF5EA"
        />
        <path
          d="M0.5 14 L0.5 9 L14 4 L29 10 L44 3 L61 9 L78 4 L96 10 L114 3 L132 9 L150 4 L168 10 L185 3 L204 9 L222 4 L240 10 L258 3 L276 9 L294 4 L309 9 L319.5 6 L319.5 14"
          fill="none"
          stroke={borderColor}
          strokeWidth={highlighted ? "1.6" : "1.1"}
        />
      </svg>

      {/* Ruled ledger body with red vertical margin line */}
      <div
        className={`ledger-ruled-paper relative flex flex-1 flex-col justify-between rounded-b-2xl border-x border-b pl-9 pr-6 pt-5 pb-7 ${
          highlighted
            ? "border-zari ring-1 ring-zari/40"
            : "border-zari/55"
        }`}
      >
        {/* Double sindoor margin line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-5 w-px bg-sindoor/55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-6 w-px bg-sindoor/25"
        />

        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xl font-semibold text-neel">
              {plan.name}
            </h3>
            {highlighted && (
              <span className="rounded-full border border-zari bg-haldi/20 px-2.5 py-0.5 text-xs font-semibold text-ink">
                Most popular
              </span>
            )}
          </div>

          <div className="mt-4 flex items-baseline gap-1.5 border-b border-sindoor/25 pb-4">
            <span className="font-mono text-3xl font-semibold tracking-tight text-ink">
              {formatInr(plan.price_inr)}
            </span>
            {plan.price_inr > 0 && (
              <span className="text-sm text-ink-soft">/ month</span>
            )}
          </div>

          <ul className="mt-5 space-y-3 text-sm text-ink-soft">
            <li className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mor" />
              <span>
                <strong className="font-mono font-medium text-ink">
                  {formatNumber(plan.questions_per_month)}
                </strong>{" "}
                questions / month
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mor" />
              <span>
                Up to{" "}
                <strong className="font-mono font-medium text-ink">
                  {formatNumber(plan.max_datasets)}
                </strong>{" "}
                {plan.max_datasets === 1 ? "dataset" : "datasets"}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mor" />
              <span>
                Up to{" "}
                <strong className="font-mono font-medium text-ink">
                  {formatNumber(plan.max_rows)}
                </strong>{" "}
                rows per dataset
              </span>
            </li>
          </ul>
        </div>

        <Link
          href="/signup"
          className={`mt-8 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
            highlighted
              ? "btn-sindoor"
              : "border border-zari/70 bg-ivory text-neel hover:border-sindoor hover:bg-khadi"
          }`}
        >
          {plan.price_inr === 0 ? "Start for free" : `Get started with ${plan.name}`}
        </Link>
      </div>
    </article>
  );
}
