import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnswerMarkdown } from "@/components/AnswerMarkdown";
import { BrandLogo } from "@/components/BrandLogo";
import { POSTS, getPost } from "@/content/posts";
import { SITE } from "@/lib/site";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.description, publishedTime: post.date, authors: [SITE.author.name] },
  };
}

export default async function BlogPost({ params }: PageProps<"/blog/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author: { "@type": "Person", name: SITE.author.name, url: SITE.author.url },
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    mainEntityOfPage: `${SITE.url}/blog/${post.slug}`,
  };
  return (
    <div className="min-h-screen bg-khadi">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-6 sm:px-6">
        <BrandLogo />
        <Link href="/blog" className="link-haldi text-sm text-ink">
          All posts
        </Link>
      </header>
      <article className="mx-auto max-w-3xl px-5 pb-20 sm:px-6">
        <p className="eyebrow mt-4">{post.readMinutes} min read</p>
        <h1 className="font-display mt-3 text-[2.1rem] font-semibold leading-tight tracking-tight text-neel sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-4 text-sm text-ink-soft">
          By{" "}
          <a href={SITE.author.url} target="_blank" rel="noreferrer" className="link-haldi text-ink">
            {SITE.author.name}
          </a>{" "}
          ·{" "}
          {new Date(post.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}
        </p>
        <div className="mt-8 border-t-2 border-b border-ink pt-1" />
        <div className="mt-8">
          <AnswerMarkdown text={post.body} />
        </div>
        <aside className="ledger-card mt-12 px-5 py-7 sm:px-8">
          <p className="font-display text-2xl font-semibold text-neel">Ask your own sheet.</p>
          <p className="mt-2 leading-7 text-ink-soft">
            50 free questions a month, in Hindi or English. Your customers&apos; personal data stays hidden from the AI.
          </p>
          <Link href="/signup" className="btn-sindoor mt-5 inline-flex px-5 py-3 font-semibold">
            Start free
          </Link>
        </aside>
      </article>
    </div>
  );
}
