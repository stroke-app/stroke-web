/**
 * Other database clients, for /compare. Only what each vendor publishes and
 * is stable: what the app is built on, where it runs, how it is priced. No
 * feature-by-feature "they lack X" claims: those go stale and are easy to get
 * wrong. Corrections go to the address on the page.
 */

export interface Competitor {
  slug: string;
  name: string;
  /** What the app is built on. */
  runtime: string;
  platforms: string;
  pricing: string;
  /** What it needs before it opens a database, if anything. */
  needs: string;
  /** The databases it opens, where the vendor lists them plainly. */
  opens?: string;
  /** One honest line on who it suits. */
  goodFor: string;
  /** Searches this page should answer. */
  searchTitle: string;
}

export const STROKE_FACTS = {
  runtime: "Native app (Rust core, system webview)",
  platforms: "macOS, Windows, Linux",
  pricing: "Free and open source (Apache-2.0), every feature, no account needed",
  needs: "Nothing: paste a URL, open a file, or sign in to a provider",
  opens:
    "28 databases, among them PostgreSQL, MySQL, SQLite, SQL Server, Oracle, MongoDB, Redis and DynamoDB",
};

/** Things Stroke does, stated as Stroke's, not as others' gaps. */
export const STROKE_EXTRAS = [
  "An AI agent in the app that reads your schema, runs queries, plans multi-step work and asks before anything destructive",
  "A built-in MCP server, so Claude Code, Cursor and other agents can query your database with access levels you set",
  "Local database servers: any version of PostgreSQL, MySQL, MariaDB, Redis or MongoDB side by side, natively or in Docker, one click to open",
  "A migrations view that shows which Prisma, Drizzle or Cloudflare D1 migrations ran, which are pending and which failed",
  "The engine's own CLI (psql, mysql, sqlcmd, redis-cli…) in a terminal tab, signed in",
  "Connections, workspaces and settings synced across devices, end-to-end encrypted",
  "SQL, document and key-value databases in one app: Postgres to MongoDB to DynamoDB",
];

export const COMPETITORS: Competitor[] = [
  {
    slug: "tableplus",
    name: "TablePlus",
    runtime: "Native app",
    platforms: "macOS, Windows, Linux, iOS",
    pricing: "One-time license; a free tier with limits",
    needs: "Nothing",
    goodFor: "People who want a mature native client and an iOS companion app.",
    searchTitle: "TablePlus alternative",
  },
  {
    slug: "dbeaver",
    name: "DBeaver",
    runtime: "Java (Eclipse platform)",
    platforms: "macOS, Windows, Linux",
    pricing: "Community edition free and open source; PRO editions by subscription",
    needs: "A Java runtime (bundled with the installer)",
    goodFor: "Teams that need a very wide range of JDBC drivers and are fine with a heavier app.",
    searchTitle: "DBeaver alternative",
  },
  {
    slug: "datagrip",
    name: "DataGrip",
    runtime: "Java (JetBrains IDE platform)",
    platforms: "macOS, Windows, Linux",
    pricing: "Subscription; free for non-commercial use",
    needs: "Nothing",
    goodFor: "JetBrains users who want the IDE's refactoring and code inspections for SQL.",
    searchTitle: "DataGrip alternative",
  },
  {
    slug: "beekeeper-studio",
    name: "Beekeeper Studio",
    runtime: "Electron",
    platforms: "macOS, Windows, Linux",
    pricing: "Community edition free and open source; paid editions",
    needs: "Nothing",
    goodFor: "People who want an open-source SQL client with a friendly interface.",
    searchTitle: "Beekeeper Studio alternative",
  },
  {
    slug: "prisma-studio",
    name: "Prisma Studio",
    runtime: "Browser, started from the Prisma CLI",
    platforms: "Anywhere Node.js runs",
    pricing: "Free",
    needs: "A Prisma project and schema",
    goodFor: "Prisma users who want to look at their data next to their schema.",
    searchTitle: "Prisma Studio alternative",
  },
  {
    slug: "drizzle-studio",
    name: "Drizzle Studio",
    runtime: "Browser, started from drizzle-kit",
    platforms: "Anywhere Node.js runs",
    pricing: "Free for local use",
    needs: "A Drizzle project and config",
    goodFor: "Drizzle users who want a quick view of their tables during development.",
    searchTitle: "Drizzle Studio alternative",
  },
  {
    slug: "pgadmin",
    name: "pgAdmin",
    runtime: "Python web app in a desktop window, or on a server",
    platforms: "macOS, Windows, Linux",
    pricing: "Free and open source",
    needs: "Nothing",
    opens: "PostgreSQL",
    goodFor: "People who administer PostgreSQL servers and want every server feature in reach.",
    searchTitle: "pgAdmin alternative",
  },
  {
    slug: "dbgate",
    name: "DbGate",
    runtime: "Electron, or a web server",
    platforms: "macOS, Windows, Linux",
    pricing: "Community edition free and open source; a paid Premium edition",
    needs: "Nothing",
    opens: "SQL and NoSQL databases; some, such as DynamoDB and Firestore, in Premium",
    goodFor: "Teams that want one client on the desktop and in the browser from their own server.",
    searchTitle: "DbGate alternative",
  },
  {
    slug: "heidisql",
    name: "HeidiSQL",
    runtime: "Native app (Free Pascal)",
    platforms: "Windows, Linux, macOS",
    pricing: "Free and open source",
    needs: "Nothing",
    opens: "MariaDB, MySQL, PostgreSQL, SQL Server, SQLite, Firebird, ClickHouse and Redshift",
    goodFor: "MySQL and MariaDB users who want a small, quick client.",
    searchTitle: "HeidiSQL alternative",
  },
  {
    slug: "phpmyadmin",
    name: "phpMyAdmin",
    runtime: "PHP, in the browser",
    platforms: "Anywhere a web server with PHP runs",
    pricing: "Free and open source",
    needs: "A web server with PHP",
    opens: "MySQL and MariaDB",
    goodFor: "People with MySQL on a web host, where it is often installed already.",
    searchTitle: "phpMyAdmin alternative",
  },
  {
    slug: "postico",
    name: "Postico",
    runtime: "Native app",
    platforms: "macOS",
    pricing: "Paid; a free evaluation with some features off",
    needs: "Nothing",
    opens: "PostgreSQL, and databases that speak its protocol such as Redshift and CockroachDB",
    goodFor: "Mac users who only work with Postgres and want an app made for it.",
    searchTitle: "Postico alternative",
  },
  {
    slug: "mongodb-compass",
    name: "MongoDB Compass",
    runtime: "Electron",
    platforms: "macOS, Windows, Linux",
    pricing: "Free; source available under the SSPL",
    needs: "Nothing",
    opens: "MongoDB",
    goodFor: "People who only use MongoDB and want its maker's own app.",
    searchTitle: "MongoDB Compass alternative",
  },
  {
    slug: "redis-insight",
    name: "Redis Insight",
    runtime: "Electron, or Docker",
    platforms: "macOS, Windows, Linux",
    pricing: "Free; source available under the SSPL",
    needs: "Nothing",
    opens: "Redis",
    goodFor: "People who only use Redis and want its maker's own app.",
    searchTitle: "Redis Insight alternative",
  },
];

export function competitorBySlug(slug: string) {
  return COMPETITORS.find((c) => c.slug === slug) ?? null;
}
