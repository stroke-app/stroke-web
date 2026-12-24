import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { GUTTER, PageHeader, PageShell } from "#/components/page";
import { POSTS, type Post } from "#/lib/blog";
import { formatReleaseDate } from "#/lib/releases";
import { seo } from "#/lib/seo";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/blog/")({
  head: () =>
    seo({
      title: "Blog · Stroke database client",
      description:
        "Guides and notes on databases from the developer of Stroke: Oracle on a Mac, local databases in Docker, AI agents and your data.",
      path: "/blog",
      breadcrumbs: [{ name: "Blog", path: "/blog" }],
    }),
  component: BlogIndex,
});

function Meta({ post, className }: { post: Post; className?: string }) {
  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground tabular-nums",
        className,
      )}
    >
      <time dateTime={post.date}>{formatReleaseDate(post.date)}</time>
      <span aria-hidden="true" className="text-faint">
        ·
      </span>
      {post.minutes} min read
    </p>
  );
}

function BlogIndex() {
  const tags = [...new Set(POSTS.flatMap((p) => p.tags))].sort();
  const [tag, setTag] = useState<string | null>(null);
  const shown = tag ? POSTS.filter((p) => p.tags.includes(tag)) : POSTS;

  return (
    <PageShell>
      <PageHeader
        title="Notes on databases."
        description="Guides from building Stroke: what works, what trips people up, and how to skip the parts that don't matter."
      />

      {tags.length > 1 && (
        <div
          className={cn(GUTTER, "flex -translate-x-3 flex-wrap gap-0.5 pb-6")}
          role="group"
          aria-label="Filter by topic"
        >
          {[null, ...tags].map((t) => (
            <button
              key={t ?? "all"}
              type="button"
              aria-pressed={tag === t}
              onClick={() => setTag(t)}
              className={cn(
                "h-8 rounded-full px-3 text-[14px] transition-colors duration-150",
                tag === t
                  ? "bg-ink/[0.08] text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t ?? "All posts"}
            </button>
          ))}
        </div>
      )}

      <ul className={cn(GUTTER, "max-w-[52rem] space-y-12 pt-6 pb-10")}>
        {shown.map((p) => (
          <li key={p.slug}>
            <Link to="/blog/$slug" params={{ slug: p.slug }} className="group block">
              <h2 className="text-[1.5rem] leading-snug tracking-[-0.03em] text-balance underline-offset-4 group-hover:underline">
                {p.title}
              </h2>
              <p className="mt-2 text-[16px] leading-[1.6] text-pretty text-muted-foreground">
                {p.description}
              </p>
              <Meta post={p} className="mt-3" />
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
