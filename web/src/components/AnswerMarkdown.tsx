import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { SITE } from "@/lib/site";

/**
 * Munshi's answer, rendered from the model's markdown (bold, lists, small tables, headings).
 * Raw HTML in the text is never rendered (react-markdown's default), links open safely.
 */
const components: Components = {
  p: ({ children }) => <p className="my-3 first:mt-0 last:mb-0">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-neel">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  h1: ({ children }) => <h3 className="font-display mt-5 mb-2 text-xl font-semibold text-neel first:mt-0">{children}</h3>,
  h2: ({ children }) => <h3 className="font-display mt-5 mb-2 text-xl font-semibold text-neel first:mt-0">{children}</h3>,
  h3: ({ children }) => <h4 className="font-display mt-4 mb-1.5 text-lg font-semibold text-neel first:mt-0">{children}</h4>,
  ul: ({ children }) => <ul className="my-3 space-y-1.5 pl-1 [&>li]:before:content-['✦']">{children}</ul>,
  ol: ({ children }) => <ol className="my-3 list-none space-y-1.5 pl-1 [counter-reset:item] [&>li]:[counter-increment:item] [&>li]:before:content-[counter(item)'.']">{children}</ol>,
  li: ({ children }) => (
    <li className="relative pl-7 before:absolute before:left-0 before:top-[0.2em] before:font-mono before:text-sm before:text-sindoor">
      {children}
    </li>
  ),
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto border border-ink/70">
      <table className="w-full border-collapse text-left text-[0.92em]">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-khadi-deep/60 font-mono text-xs uppercase tracking-wider text-ink-soft">{children}</thead>,
  th: ({ children }) => <th className="border-b border-ink/40 px-3 py-2 font-semibold">{children}</th>,
  td: ({ children }) => <td className="border-b border-dashed border-ink/15 px-3 py-2 tabular-nums">{children}</td>,
  code: ({ children }) => <code className="rounded-[2px] bg-khadi-deep/70 px-1.5 py-0.5 font-mono text-[0.85em]">{children}</code>,
  blockquote: ({ children }) => <blockquote className="my-3 border-l-[3px] border-haldi pl-4 text-ink-soft">{children}</blockquote>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer noopener" className="link-haldi">
      {children}
    </a>
  ),
  hr: () => <hr className="my-4 border-dashed border-ink/25" />,
};

/** Blog posts: "##" is a real H2 under the page's H1, and links to our own pages stay in this tab. */
const articleComponents: Components = {
  ...components,
  h2: ({ children }) => <h2 className="font-display mt-8 mb-2 text-2xl font-semibold text-neel first:mt-0">{children}</h2>,
  h3: ({ children }) => <h3 className="font-display mt-5 mb-1.5 text-xl font-semibold text-neel first:mt-0">{children}</h3>,
  a: ({ children, href }) => {
    const own = href?.startsWith("/") || href?.startsWith(SITE.url);
    return (
      <a href={href} {...(own ? {} : { target: "_blank", rel: "noreferrer noopener" })} className="link-haldi">
        {children}
      </a>
    );
  },
};

export function AnswerMarkdown({ text, article = false }: { text: string; article?: boolean }) {
  return (
    <div className="text-[1.02rem] leading-[1.75] text-ink sm:text-[1.06rem]">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={article ? articleComponents : components}>
        {text}
      </ReactMarkdown>
    </div>
  );
}
