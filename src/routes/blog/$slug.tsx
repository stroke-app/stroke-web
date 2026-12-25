import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { BlogWidget } from "#/components/blog-widgets";
import { PostLink } from "#/components/blog/post-link";
import { Markdown } from "#/components/markdown";
import { GUTTER, PageShell } from "#/components/page";
import { MEASURE, SPLIT, SplitHeading } from "#/components/rows";
import { POSTS, postBySlug } from "#/lib/blog";
import { formatReleaseDate } from "#/lib/releases";
import { DEFAULT_OG_IMAGE, ORGANIZATION, seo, SITE_URL } from "#/lib/seo";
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
      ogType: "article",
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
          image: DEFAULT_OG_IMAGE,
          keywords: p.tags.join(", "),
          wordCount: p.body.split(/\s+/).length,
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
      <article className={cn(GUTTER, "pt-14 pb-16 md:pt-20")}>
        <h1 className="max-w-[18ch] text-[2.5rem] leading-[1.05] tracking-[-0.045em] text-balance md:text-[4rem]">
          {p.title}
        </h1>
        <p className="mt-6 max-w-[42rem] text-[19px] leading-[1.5] text-pretty text-muted-foreground md:text-[21px]">
          {p.description}
        </p>
        <div className={cn(SPLIT, "mt-12 md:mt-16")}>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-faint tabular-nums lg:sticky lg:top-28 lg:block lg:space-y-1 lg:self-start lg:pt-1">
            <p>
              <Link
                to="/blog"
                className="text-foreground underline-offset-4 transition-colors duration-150 hover:underline"
              >
                {p.topic}
              </Link>
            </p>
            <p>
              <time dateTime={p.updated ?? p.date}>
                {p.updated ? "Updated " : ""}
                {formatReleaseDate(p.updated ?? p.date)}
              </time>
            </p>
            <p>{p.minutes} min read</p>
            <p>broisnees</p>
          </div>
          <div className={cn(MEASURE, "[&>:first-child]:mt-0")}>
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
        </div>
      </article>

      {more.length > 0 && (
        <section aria-labelledby="more-title" className={cn(GUTTER, SPLIT, "pt-8 pb-28")}>
          <SplitHeading>
            <span id="more-title">Read next</span>
          </SplitHeading>
          <ul className={cn(MEASURE, "space-y-8")}>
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
