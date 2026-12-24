/**
 * The Studio SDK's docs. Each page is a Markdown file in src/content/sdk, and
 * this list has the order, the titles and the descriptions. People get it as a
 * page, agents as text: /docs/sdk/hono and /docs/sdk/hono.md.
 */
export interface SdkDoc {
  slug: string;
  title: string;
  /** In the menu, when the title is too long for it. */
  short?: string;
  description: string;
}

/** The first page. It lives at /docs/sdk itself. */
export const SDK_DOCS_HOME = "getting-started";

const framework = (slug: string, name: string): SdkDoc => ({
  slug,
  title: `Studio in ${name}`,
  short: name,
  description: `Add a database studio to ${name}: the files to write, the route, and your own sign-in.`,
});

export const SDK_DOCS: { group: string; pages: SdkDoc[] }[] = [
  {
    group: "Start",
    pages: [
      {
        slug: SDK_DOCS_HOME,
        title: "Studio SDK",
        short: "Getting started",
        description: "Put a database studio on a route of your own backend with one command.",
      },
      {
        slug: "init",
        title: "The init command",
        description: "What npx stroke-studio init looks at, what it writes, and its options.",
      },
    ],
  },
  {
    group: "Frameworks",
    pages: [
      framework("next-js", "Next.js"),
      framework("sveltekit", "SvelteKit"),
      framework("nuxt", "Nuxt"),
      framework("astro", "Astro"),
      framework("react-router", "React Router"),
      framework("tanstack-start", "TanStack Start"),
      framework("solidstart", "SolidStart"),
      framework("hono", "Hono"),
      framework("express", "Express"),
      framework("fastify", "Fastify"),
      framework("nestjs", "NestJS"),
      framework("koa", "Koa"),
      framework("elysia", "Elysia"),
      framework("bun", "Bun"),
      framework("cloudflare-workers", "Cloudflare Workers"),
      {
        slug: "other-servers",
        title: "Deno, node:http and others",
        short: "Deno and others",
        description: "Mount the studio in Deno, node:http, H3, or any server with a web Request.",
      },
    ],
  },
  {
    group: "Databases",
    pages: [
      {
        slug: "databases",
        title: "Databases",
        short: "Overview",
        description: "What to pass as db: the clients, hosts and connection strings that work.",
      },
      {
        slug: "postgresql",
        title: "PostgreSQL",
        description: "Use the studio with pg, postgres, Bun's SQL or PGlite.",
      },
      {
        slug: "mysql",
        title: "MySQL and MariaDB",
        description: "Use the studio with mysql2 or mariadb.",
      },
      {
        slug: "sqlite",
        title: "SQLite",
        description: "Use the studio with better-sqlite3, node:sqlite or bun:sqlite.",
      },
      {
        slug: "neon",
        title: "Neon",
        description: "Use the studio with Neon over HTTP, WebSockets or pg.",
      },
      {
        slug: "supabase",
        title: "Supabase",
        description: "Use the studio with a Supabase database, and hide Supabase's own tables.",
      },
      {
        slug: "planetscale",
        title: "PlanetScale",
        description: "Use the studio with PlanetScale's client or mysql2.",
      },
      {
        slug: "turso",
        title: "Turso",
        description: "Use the studio with Turso and libSQL.",
      },
      {
        slug: "cloudflare",
        title: "Cloudflare databases",
        short: "Cloudflare",
        description: "Use the studio with D1, Durable Objects and Hyperdrive.",
      },
    ],
  },
  {
    group: "ORMs",
    pages: [
      {
        slug: "drizzle",
        title: "Drizzle",
        description: "Pass your Drizzle database to the studio.",
      },
      {
        slug: "prisma",
        title: "Prisma",
        description: "Pass your Prisma client or its driver adapter to the studio.",
      },
      {
        slug: "other-orms",
        title: "TypeORM, Knex, Sequelize and Kysely",
        short: "TypeORM, Knex and others",
        description: "Pass a TypeORM data source, Knex, Sequelize, or the pool behind Kysely.",
      },
    ],
  },
  {
    group: "Access",
    pages: [
      {
        slug: "sign-in",
        title: "Sign-in",
        description: "Let people in with a password, names of their own, or the session you have.",
      },
      {
        slug: "security",
        title: "Security",
        description: "Read-only access, hidden tables, the log, and what the database enforces.",
      },
      {
        slug: "production",
        title: "Production",
        description: "What to check before you deploy, behind a proxy and on serverless.",
      },
    ],
  },
  {
    group: "Reference",
    pages: [
      {
        slug: "options",
        title: "Options",
        description: "Every option of createStudio, with its default.",
      },
      {
        slug: "api",
        title: "Server API",
        description: "Call the studio from your own code: rows, SQL and edits as typed functions.",
      },
      {
        slug: "plugins",
        title: "Plugins",
        description: "Refuse a call, change its answer, or add one of your own.",
      },
      {
        slug: "theming",
        title: "Look and themes",
        description: "Set the theme, colors, typefaces and density everyone starts with.",
      },
      {
        slug: "embed",
        title: "In a page of your own",
        description: "Draw the studio into an element of your page with stroke-studio/client.",
      },
    ],
  },
  {
    group: "Docs and agents",
    pages: [
      {
        slug: "reference",
        title: "Database reference",
        description: "Pages that explain every table to the people who build on it.",
      },
      {
        slug: "agents",
        title: "Agents and MCP",
        description: "Let Claude Code, Codex and Cursor read your database's structure.",
      },
      {
        slug: "troubleshooting",
        title: "Troubleshooting",
        description: "What each error means and how to fix it.",
      },
    ],
  },
];

export const SDK_PAGES = SDK_DOCS.flatMap((g) => g.pages);

export const sdkDoc = (slug: string) => SDK_PAGES.find((p) => p.slug === slug) ?? null;

export const sdkDocPath = (slug: string) =>
  slug === SDK_DOCS_HOME ? "/docs/sdk" : `/docs/sdk/${slug}`;

/** Each page is a chunk of its own, so opening one doesn't load the others. */
const files = import.meta.glob("/src/content/sdk/*.md", {
  query: "?raw",
  import: "default",
}) as Partial<Record<string, () => Promise<unknown>>>;

export async function loadSdkDoc(slug: string) {
  const read = files[`/src/content/sdk/${slug}.md`];
  return read && sdkDoc(slug) ? ((await read()) as string).trim() : null;
}

/** The page as an agent reads it, with links that work outside the site. */
export async function sdkDocMarkdown(slug: string, site: string) {
  const [doc, body] = [sdkDoc(slug), await loadSdkDoc(slug)];
  if (!doc || !body) return null;
  const text = body.replace(/\]\((\/[^)]*)\)/g, (_, path: string) => {
    const page = /^\/docs\/sdk\/([\w-]+)$/.exec(path)?.[1];
    return `](${site}${path}${page ? ".md" : ""})`;
  });
  return `# ${doc.title}\n\n> ${doc.description}\n\n${text}\n`;
}
