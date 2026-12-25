export const SITE_URL = "https://stroke.click";
export const SITE_NAME = "Stroke";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og.png`;
const DEFAULT_OG_IMAGE_ALT =
  "Stroke, the free open-source database client for agents and humans: PostgreSQL, Cloudflare D1, MySQL, SQLite, MongoDB, Redis, ClickHouse, DuckDB and more.";
export const REPO_URL = "https://github.com/stroke-app/stroke";
export const LICENSE_URL = "https://www.apache.org/licenses/LICENSE-2.0";

/** Every engine Stroke connects to today, for copy and structured data. */
export const ENGINES =
  "28 databases, among them PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle, MongoDB, Redis, ClickHouse, DuckDB, DynamoDB, Snowflake, Turso and Cloudflare D1";

export const CORE_FEATURES = [
  "Fast data grid with staged edits, multi-column sorting, filtering, column stats, and CSV/JSON/Excel/Parquet/SQL export",
  "Schema-aware SQL editor with autocomplete, multiple result tabs, EXPLAIN query plans, saved queries, and SQL notebooks",
  "Interactive ER schema diagrams, relation tree, schema timeline, and row-by-row data diff",
  "Built-in AI assistant with schema-aware skills (built-in and custom Markdown SKILL.md) and a local MCP server for Claude Code, Cursor, and Codex",
  "One-click cloud provider sign-in for Cloudflare D1, Neon, Supabase, PlanetScale, Turso, Railway, TiDB Cloud, and Prisma Postgres",
  "Browser Web Studio via npx strokedb and embeddable stroke-studio SDK with auto-generated database reference docs and MCP",
  "Backup and restore across PostgreSQL, MySQL, SQLite, Cloudflare D1, Turso, DuckDB, and SQL Server",
  "Direct connections from your computer with OS keychain storage, SSH tunnels, read-only mode, and end-to-end encrypted sync",
];

export function canonicalUrl(path: string) {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

export const ORGANIZATION = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/icon.png`,
    width: 1024,
    height: 1024,
  },
  description:
    "Makers of Stroke, a free and open source database client, web studio, and Studio SDK for macOS, Windows and Linux.",
  sameAs: [
    REPO_URL,
    "https://www.npmjs.com/package/strokedb",
    "https://www.npmjs.com/package/stroke-studio",
  ],
};

/**
 * Site identity for search engines. Google reads the WebSite name for the
 * site-name line above a result and the Organization logo for its icon, so
 * both ship on the home page.
 */
export const SITE_IDENTITY = [
  {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: ["Stroke database client", "StrokeDB", "stroke.click"],
    url: `${SITE_URL}/`,
    publisher: { "@id": `${SITE_URL}/#organization` },
  },
  ORGANIZATION,
];

/**
 * The app as a SoftwareApplication node. "Stroke" alone is an ambiguous word,
 * so the alternate names pair it with what it is. Pages without the full site
 * identity should add ORGANIZATION too, so `publisher` resolves.
 */
export function softwareApplication({
  path,
  description,
  operatingSystem = "macOS, Windows, Linux",
  downloadUrl,
  softwareVersion,
  screenshots = [],
  featureList = CORE_FEATURES,
  keywords,
}: {
  /** The page describing this app (or one OS build of it). */
  path: string;
  description: string;
  operatingSystem?: string;
  /** Direct file links when the release is known; the page otherwise. */
  downloadUrl?: string | string[];
  /** Only from real release data; left out rather than guessed. */
  softwareVersion?: string;
  /** Site paths of extra product screenshots, e.g. "/shots/table.webp". */
  screenshots?: string[];
  featureList?: string[];
  keywords?: string;
}) {
  // One app across the site; each OS or database page describes its own view.
  const dedicated = path.startsWith("/download/") || path.startsWith("/databases/");
  const url = dedicated ? canonicalUrl(path) : `${SITE_URL}/`;
  return {
    "@type": "SoftwareApplication",
    disambiguatingDescription:
      "Software for working with databases. Not a medical stroke registry or dataset.",
    "@id": `${url}#app`,
    name: SITE_NAME,
    alternateName: [
      "Stroke database client",
      "Stroke database viewer",
      "StrokeDB",
      "Stroke DB",
      "Stroke SQL client",
    ],
    description,
    url,
    applicationCategory: "DeveloperApplication",
    applicationSubCategory: "Database client",
    operatingSystem,
    isAccessibleForFree: true,
    license: LICENSE_URL,
    downloadUrl: downloadUrl ?? `${SITE_URL}/download`,
    installUrl: path.startsWith("/download/") ? url : `${SITE_URL}/download`,
    ...(softwareVersion ? { softwareVersion } : {}),
    releaseNotes: `${SITE_URL}/changelog`,
    image: `${SITE_URL}/icon.png`,
    screenshot: [`${SITE_URL}/shots/ai-chat.webp`, ...screenshots.map((s) => `${SITE_URL}${s}`)],
    featureList,
    ...(keywords ? { keywords } : {}),
    publisher: { "@id": `${SITE_URL}/#organization` },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      url: `${SITE_URL}/pricing`,
      description: "Free and open source under Apache-2.0. Every feature, no account needed.",
    },
  };
}

/** TechArticle structured data for documentation pages. */
export function techArticle({
  headline,
  description,
  path,
  keywords,
}: {
  headline: string;
  description: string;
  path: string;
  keywords?: string;
}) {
  const url = canonicalUrl(path);
  return {
    "@type": "TechArticle",
    "@id": `${url}#article`,
    headline,
    description,
    url,
    mainEntityOfPage: url,
    ...(keywords ? { keywords } : {}),
    image: DEFAULT_OG_IMAGE,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

/** ItemList structured data for directory/index pages (/databases, /compare, /blog, /themes). */
export function itemList(items: { name: string; path: string; description?: string }[]) {
  return {
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: item.path.startsWith("http") ? item.path : canonicalUrl(item.path),
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

/** A FAQPage node: questions and answers search engines and assistants can quote. */
export function faqPage(items: { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
}

/** One JSON-LD script tag holding every node in `graph`. */
export function jsonLd(graph: Record<string, unknown>[]) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }),
  };
}

interface SeoOptions {
  title: string;
  description: string;
  /** Route path used for the canonical URL and og:url, e.g. "/download" */
  path: string;
  image?: string;
  /** Describes `image` for people who can't see it. Required with a custom image. */
  imageAlt?: string;
  ogType?: "website" | "article";
  /** Optional plain-text / Markdown mirror path for agents, e.g. "/docs/sdk/hono.md". */
  alternateMarkdown?: string;
  /**
   * Trail from the home page down to this page, e.g.
   * [{ name: "Download", path: "/download" }, { name: "Linux", path: "/download/linux" }].
   * Emitted as BreadcrumbList structured data. Home is prepended for you.
   */
  breadcrumbs?: { name: string; path: string }[];
  /** More structured-data nodes, emitted in the same JSON-LD graph as the breadcrumbs. */
  schema?: Record<string, unknown>[];
}

/**
 * Standard head tags for a public page: title, description, canonical,
 * robots, and Open Graph / Twitter cards. Spread the result into a route's
 * head():
 *
 *   head: () => seo({ title, description, path: "/download" })
 */
export function seo({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  imageAlt = DEFAULT_OG_IMAGE_ALT,
  ogType = "website",
  alternateMarkdown,
  breadcrumbs,
  schema = [],
}: SeoOptions) {
  const url = canonicalUrl(path);
  const trail = breadcrumbs ? [{ name: SITE_NAME, path: "/" }, ...breadcrumbs] : null;
  const graph = [
    ...schema,
    ...(trail
      ? [
          {
            "@type": "BreadcrumbList",
            itemListElement: trail.map((crumb, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: crumb.name,
              item: canonicalUrl(crumb.path),
            })),
          },
        ]
      : []),
  ];
  return {
    meta: [
      { title },
      { name: "description", content: description },
      // Lets search show large screenshots and full snippets for public pages.
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { property: "og:type", content: ogType },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: imageAlt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
      { name: "twitter:image:alt", content: imageAlt },
    ],
    links: [
      { rel: "canonical", href: url },
      ...(alternateMarkdown
        ? [{ rel: "alternate", type: "text/markdown", href: `${SITE_URL}${alternateMarkdown}` }]
        : []),
    ],
    scripts: graph.length > 0 ? [jsonLd(graph)] : [],
  };
}

/** Head tags for private or auth pages that should stay out of search results. */
export function noIndex() {
  return {
    meta: [{ name: "robots", content: "noindex, nofollow" }],
  };
}
