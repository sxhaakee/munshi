"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError, getAdminStats, type AdminStats } from "@/lib/api";
import { BrandLogo } from "./BrandLogo";

function Tile({ label, value, sub }: { label: string; value: number | string; sub?: string }) {
  return (
    <div className="ledger-slip px-4 py-4">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink-soft">{label}</p>
      <p className="font-display mt-1 text-3xl font-semibold tabular-nums text-neel">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-ink-soft">{sub}</p>}
    </div>
  );
}

/** 14 thin bars, one series, value on hover; the title names the series. */
function Bars({ title, data, field, color }: { title: string; data: AdminStats["daily"]; field: "signups" | "questions"; color: string }) {
  const max = Math.max(1, ...data.map((d) => d[field]));
  const total = data.reduce((s, d) => s + d[field], 0);
  return (
    <figure className="ledger-slip px-4 pt-4 pb-3">
      <figcaption className="flex items-baseline justify-between">
        <span className="text-sm font-semibold text-ink">{title}</span>
        <span className="font-mono text-xs text-ink-soft">{total} in 14 days</span>
      </figcaption>
      <div className="mt-4 flex h-32 items-end gap-[3px] border-b border-ink/40">
        {data.map((d) => (
          <div key={d.day} className="group relative flex h-full flex-1 items-end">
            <div
              className="w-full rounded-t-[3px]"
              style={{ height: `${(d[field] / max) * 100}%`, minHeight: d[field] ? 3 : 0, background: color }}
            />
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap bg-ink px-2 py-1 font-mono text-[0.68rem] text-khadi group-hover:block">
              {d.day.slice(5)} · {d[field]}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between font-mono text-[0.65rem] text-ink-soft">
        <span>{data[0]?.day.slice(5)}</span>
        <span>today</span>
      </div>
    </figure>
  );
}

export function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .catch((err) =>
        setError(err instanceof ApiError && err.status === 404 ? "This page is only for Munshi's owner." : "Couldn't load stats."),
      );
  }, []);

  const g = stats?.grounding_30_days ?? {};
  const graded = (g.verified ?? 0) + (g.repaired ?? 0) + (g.fallback ?? 0);

  return (
    <div className="min-h-screen bg-khadi">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-6">
        <BrandLogo href="/app" />
        <Link href="/app" className="link-haldi text-sm text-ink">
          Back to workspace
        </Link>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-16 sm:px-6">
        <p className="eyebrow">Owner&apos;s bahi</p>
        <h1 className="font-display mt-2 text-3xl font-semibold text-neel sm:text-4xl">How Munshi is doing</h1>
        {error && <p className="mt-6 text-ink-soft">{error}</p>}
        {!stats && !error && <p className="mt-6 text-ink-soft">Loading…</p>}
        {stats && (
          <>
            <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
              <Tile label="Users" value={stats.users.total} sub={`+${stats.users.today} today · +${stats.users.last_7_days} this week`} />
              <Tile label="Active this week" value={stats.activity.active_users_7_days} sub="asked at least one question" />
              <Tile label="Questions" value={stats.activity.questions_total} sub={`${stats.activity.questions_today} today · ${stats.activity.questions_7_days} this week`} />
              <Tile label="Own data uploads" value={stats.activity.datasets_uploaded} sub={`${stats.activity.users_who_loaded_demo} tried the demo`} />
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <Bars title="Signups per day" data={stats.daily} field="signups" color="#B3261E" />
              <Bars title="Questions per day" data={stats.daily} field="questions" color="#0F6E6E" />
            </div>
            <div className="ledger-slip mt-3 px-4 py-4">
              <p className="text-sm font-semibold text-ink">Answer grounding, last 30 days</p>
              <p className="mt-1 text-sm text-ink-soft">
                {graded === 0
                  ? "No data answers yet."
                  : `${g.verified ?? 0} verified first time · ${g.repaired ?? 0} corrected by the checker · ${g.fallback ?? 0} shown as raw rows · ${g.no_rows ?? 0} with no matching rows`}
              </p>
            </div>
            <div className="ledger-slip mt-3 px-4 py-4">
              <p className="text-sm font-semibold text-ink">
                Feedback, last 30 days: 👍 {stats.feedback_30_days.up} · 👎 {stats.feedback_30_days.down}
              </p>
              {stats.disliked_questions.length > 0 && (
                <>
                  <p className="mt-2 text-xs text-ink-soft">Questions people disliked the answer to (fix these first):</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-ink">
                    {stats.disliked_questions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            <h2 className="font-display mt-10 text-xl font-semibold text-neel">Newest users</h2>
            <p className="mt-1 text-sm text-ink-soft">Write to the first ones personally; their feedback is gold.</p>
            <div className="mt-3 overflow-x-auto border border-ink/60 bg-ivory">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-khadi-deep/60 font-mono text-xs uppercase tracking-wider text-ink-soft">
                  <tr>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Email</th>
                    <th className="px-3 py-2">Joined (IST)</th>
                    <th className="px-3 py-2 text-right">Questions</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_signups.map((u) => (
                    <tr key={u.email} className="border-t border-dashed border-ink/15">
                      <td className="px-3 py-2">{u.name}</td>
                      <td className="px-3 py-2">{u.email}</td>
                      <td className="px-3 py-2 font-mono text-xs">{u.joined.replace("T", " ").slice(0, 16)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{u.questions_30_days}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
