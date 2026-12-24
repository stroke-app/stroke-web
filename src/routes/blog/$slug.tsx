import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { BlogWidget } from "#/components/blog-widgets";
import { PostLink } from "#/components/blog/post-link";
import { Markdown } from "#/components/markdown";
import { GUTTER, PageShell } from "#/components/page";
import { POSTS, postBySlug } from "#/lib/blog";
import { formatReleaseDate } from "#/lib/releases";
import { ORGANIZATION, seo, SITE_URL } from "#/lib/seo";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    if (!postBySlug(params.slug)) throw notFound();
    return { slug: params.slug };
  },
  head: ({ params }) => {
    const p = postBySlug(params.slug);
    if (!p) return {};
    return seo({
      title: `${p.title} · Stroke blog`,
      description: p.description,
      path: `/blog/${p.slug}`,
      breadcrumbs: [
        { name: "Blog", path: "/blog" },
        { name: p.title, path: `/blog/${p.slug}` },
      ],
      schema: [
        {
          "@type": "BlogPosting",
          headline: p.title,
          description: p.description,
          datePublished: p.date,
          dateModified: p.updated ?? p.date,
          keywords: p.tags.join(", "),
          mainEntityOfPage: `${SITE_URL}/blog/${p.slug}`,
          publisher: { "@id": `${SITE_URL}/#organization` },
          url: `${SITE_URL}/blog/${p.slug}`,
          author: { "@type": "Person", name: "broisnees", url: "https://github.com/broisnees" },
        },
        ORGANIZATION,
      ],
    });
  },
  component: PostPage,
});

/** Reading type for posts: one column, larger body, real section headings. */
const ARTICLE =
  "text-[18px] leading-[1.7] text-muted-foreground [&_h3]:pt-8 [&_h3]:text-[1.625rem] [&_h3]:leading-[1.2] [&_h3]:font-semibold [&_h3]:tracking-[-0.035em] [&_h3]:text-foreground [&_h3]:after:hidden [&_h4]:text-[18px] [&_strong]:text-foreground";

function PostPage() {
  const { slug } = Route.useLoaderData();
  const p = postBySlug(slug)!;
  // The same topic first, then the newest of the rest.
  const more = POSTS.filter((x) => x.slug !== p.slug)
    .sort((a, b) => Number(b.topic === p.topic) - Number(a.topic === p.topic))
    .slice(0, 3);
  return (
    <PageShell>
      <article className={cn(GUTTER, "mx-auto w-full max-w-[52rem] pt-16 pb-12 md:pt-24")}>
        <Link
          to="/blog"
          className="text-[15px] text-faint transition-colors duration-150 hover:text-foreground"
        >
          {p.topic}
        </Link>
        <h1 className="mt-4 text-[2.5rem] leading-[1.05] tracking-[-0.045em] text-balance md:text-[3.75rem]">
          {p.title}
        </h1>
        <p className="mt-6 text-[20px] leading-[1.5] text-pretty text-muted-foreground md:text-[22px]">
          {p.description}
        </p>
        <p className="mt-6 text-[15px] text-faint tabular-nums">
          broisnees,{" "}
          <time dateTime={p.updated ?? p.date}>
            {p.updated ? "updated " : ""}
            {formatReleaseDate(p.updated ?? p.date)}
          </time>
          . {p.minutes} min read.
        </p>
        <div className="mt-14 md:mt-16">
          {/* A line holding only {{name}} places an interactive widget. */}
          {p.body
            .split(/^\{\{([a-z-]+)\}\}$/m)
            .map((part, i) =>
              i % 2 ? (
                <BlogWidget key={i} name={part} />
              ) : part.trim() ? (
                <Markdown key={i} text={part} className={ARTICLE} />
              ) : null,
            )}
        </div>
      </article>

      {more.length > 0 && (
        <section
          aria-labelledby="more-title"
          className={cn(GUTTER, "mx-auto w-full max-w-[52rem] pt-8 pb-28")}
        >
          <h2 id="more-title" className="text-[1.625rem] tracking-[-0.035em]">
            Read next
          </h2>
          <ul className="mt-6 space-y-6">
            {more.map((m) => (
              <li key={m.slug}>
                <PostLink post={m} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </PageShell>
  );
}
