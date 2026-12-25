import { createFileRoute } from "@tanstack/react-router";

import { POSTS } from "#/lib/blog";
import { COMPETITORS } from "#/lib/competitors";
import { ENGINES } from "#/lib/engines";
import { $getLatestRelease } from "#/lib/latest-release";
import { SDK_PAGES, sdkDocPath } from "#/lib/sdk-docs";
import { canonicalUrl } from "#/lib/seo";
import { TOPICS } from "#/lib/topics";

const PRIORITY_ENGINES = new Set([
  "postgresql",
  "cloudflare-d1",
  "mysql",
  "sqlite",
  "mongodb",
  "redis",
  "sql-server",
  "clickhouse",
  "duckdb",
  "turso",
]);

/**
 * Public, indexable pages. Add new marketing pages here. `release: true`
 * marks pages whose content changes with each release, so their lastmod is
 * the latest release date; the rest carry no lastmod rather than a guess.
 */
const PAGES: {
  path: string;
  priority: string;
  changefreq: string;
  release?: boolean;
  /** A known date (YYYY-MM-DD), e.g. a blog post's. */
  lastmod?: string;
}[] = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/download", priority: "0.9", changefreq: "weekly", release: true },
  { path: "/download/macos", priority: "0.9", changefreq: "weekly", release: true },
  { path: "/download/windows", priority: "0.9", changefreq: "weekly", release: true },
  { path: "/download/linux", priority: "0.9", changefreq: "weekly", release: true },
  { path: "/sdk", priority: "0.9", changefreq: "weekly" },
  { path: "/skill", priority: "0.9", changefreq: "weekly" },
  { path: "/studio", priority: "0.9", changefreq: "weekly" },
  { path: "/features", priority: "0.8", changefreq: "monthly" },
  ...TOPICS.map((t) => ({ path: `/features/${t.slug}`, priority: "0.8", changefreq: "monthly" })),
  { path: "/stroke-3", priority: "0.7", changefreq: "monthly" },
  { path: "/pricing", priority: "0.8", changefreq: "monthly" },
  { path: "/docs", priority: "0.8", changefreq: "monthly" },
  { path: "/docs/mcp", priority: "0.8", changefreq: "monthly" },
  { path: "/docs/skills", priority: "0.8", changefreq: "monthly" },
  { path: "/docs/odbc", priority: "0.6", changefreq: "monthly" },
  ...SDK_PAGES.map((p) => ({
    path: sdkDocPath(p.slug),
    priority:
      p.slug === "getting-started" || p.slug === "reference" || p.slug === "cloudflare"
        ? "0.7"
        : "0.6",
    changefreq: "monthly",
  })),
  { path: "/changelog", priority: "0.6", changefreq: "weekly", release: true },
  { path: "/roadmap", priority: "0.5", changefreq: "monthly" },
  { path: "/themes", priority: "0.7", changefreq: "weekly" },
  { path: "/sponsors", priority: "0.4", changefreq: "monthly" },
  { path: "/databases", priority: "0.9", changefreq: "monthly" },
  ...ENGINES.map((e) => ({
    path: `/databases/${e.slug}`,
    priority: PRIORITY_ENGINES.has(e.slug) ? "0.8" : e.via === "odbc" ? "0.5" : "0.7",
    changefreq: "monthly",
  })),
  { path: "/compare", priority: "0.8", changefreq: "monthly" },
  ...COMPETITORS.map((c) => ({
    path: `/compare/${c.slug}`,
    priority: "0.7",
    changefreq: "monthly",
  })),
  { path: "/blog", priority: "0.7", changefreq: "weekly" },
  ...POSTS.map((p) => ({
    path: `/blog/${p.slug}`,
    priority: "0.7",
    changefreq: "monthly",
    lastmod: (p.updated ?? p.date).slice(0, 10) || undefined,
  })),
  { path: "/legal", priority: "0.2", changefreq: "yearly" },
  { path: "/terms", priority: "0.2", changefreq: "yearly" },
  { path: "/privacy", priority: "0.2", changefreq: "yearly" },
  { path: "/security", priority: "0.3", changefreq: "yearly" },
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const release = await $getLatestRelease().catch(() => null);
        const released = release?.published_at.slice(0, 10);

        const urls = PAGES.map((p) => {
          const date = p.lastmod ?? (p.release ? released : undefined);
          const lastmod = date ? `\n    <lastmod>${date}</lastmod>` : "";
          return `  <url>
    <loc>${canonicalUrl(p.path)}</loc>${lastmod}
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`;
        }).join("\n");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
