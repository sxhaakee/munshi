import type { MetadataRoute } from "next";
import { POSTS } from "@/content/posts";
import { SITE } from "@/lib/site";

/**
 * Google uses <lastmod> only while it stays truthful, so bump a page's date when its content really
 * changes (never `new Date()`), and ignores <priority> and <changefreq>, so those are left out.
 */
const PAGES = [
  { path: "", updated: "2026-12-23" },
  { path: "/signup", updated: "2026-12-15" },
  { path: "/login", updated: "2026-12-15" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const newestPost = POSTS.map((p) => p.date).sort().at(-1);
  return [
    ...PAGES.map((p) => ({ url: `${SITE.url}${p.path}`, lastModified: p.updated })),
    { url: `${SITE.url}/blog`, lastModified: newestPost },
    ...POSTS.map((p) => ({ url: `${SITE.url}/blog/${p.slug}`, lastModified: p.date })),
  ];
}
