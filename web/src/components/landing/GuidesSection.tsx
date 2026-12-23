import Link from "next/link";
import { POSTS } from "@/content/posts";

/** Links the guides from the homepage so visitors and search engines reach them in one step. */
export function GuidesSection() {
  return (
    <section aria-labelledby="guides-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="eyebrow">Free guides</p>
      <h2 id="guides-heading" className="font-display mt-2.5 text-3xl font-semibold tracking-tight text-neel sm:text-4xl">
        Learn to read your own sales sheet.
      </h2>
      <ul className="mt-8 grid gap-5 md:grid-cols-3">
        {POSTS.slice(0, 3).map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`} className="ledger-card group flex h-full flex-col px-5 py-6">
              <h3 className="font-display text-xl font-semibold leading-snug text-neel group-hover:text-sindoor">{p.title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-soft">{p.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
