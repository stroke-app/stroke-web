import { createFileRoute } from "@tanstack/react-router";

import { PostLink } from "#/components/blog/post-link";
import { GUTTER, PageHeader, PageShell } from "#/components/page";
import { POSTS } from "#/lib/blog";
import { seo, SITE_URL } from "#/lib/seo";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/blog/")({
  head: () =>
    seo({
      title: "Database guides: clients, AI agents, MCP and web studios · Stroke",
      description:
        "Guides on choosing a database client, giving Claude Code and Cursor access to your database, and putting a studio in your own app.",
      path: "/blog",
      breadcrumbs: [{ name: "Blog", path: "/blog" }],
      schema: [
        {
          "@type": "ItemList",
          itemListElement: POSTS.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE_URL}/blog/${p.slug}`,
            name: p.title,
          })),
        },
      ],
    }),
  component: BlogIndex,
});

/** In the order a newcomer would read them. */
const TOPICS = ["Choosing a client", "Agents", "Web studio and SDK", "How-to"];

function BlogIndex() {
  return (
    <PageShell>
      <PageHeader
        align="start"
        title="Notes on databases"
        description="What I learned building Stroke: how to pick a client, how to let an agent in safely, and how to get past the errors."
      />
      <div className={cn(GUTTER, "space-y-20 pb-28")}>
        {TOPICS.map((topic) => (
          <section
            key={topic}
            aria-label={topic}
            className="grid gap-x-16 gap-y-6 lg:grid-cols-[16rem_minmax(0,42rem)]"
          >
            <h2 className="text-[1.25rem] leading-[1.3] tracking-[-0.025em] text-faint">{topic}</h2>
            <ul className="space-y-9">
              {POSTS.filter((p) => p.topic === topic).map((p) => (
                <li key={p.slug}>
                  <PostLink post={p} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
