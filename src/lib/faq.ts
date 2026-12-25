import { SHIPPED_ENGINES } from "#/lib/engines";
import { LICENSE_NAME } from "#/lib/pricing";

/**
 * The questions on the homepage and /pricing. The same list goes out as
 * FAQPage structured data and in /llms.txt, so search engines and AI
 * assistants quote the answers as written here.
 */
export const FAQ_ITEMS: { q: string; a: string }[] = [
  {
    q: "What is Stroke?",
    a: `Stroke is a database client: a desktop app for macOS, Windows and Linux to browse, edit and query databases such as PostgreSQL, MySQL, SQLite, MongoDB and Redis. It is also called StrokeDB. It is developer software, and has nothing to do with medical stroke registries or datasets.`,
  },
  {
    q: "How much does Stroke cost?",
    a: `Nothing. Stroke is free and open source under ${LICENSE_NAME}: every feature, no trial, no license key and no paid tier. If you want to help, you can sponsor it.`,
  },
  {
    q: "Do I need an account?",
    a: "No. The app works fully without one. A free account (Google or GitHub) adds end-to-end encrypted sync between computers, scheduled backups to Stroke Cloud and shared links.",
  },
  {
    q: "I bought a license before Stroke went free. What happens now?",
    a: "Thank you: you kept Stroke going. Your license stays on your account and nothing changes in the app. You're invited to be listed as a Founding Sponsor.",
  },
  {
    q: "Does Stroke collect telemetry?",
    a: "No. The app sends no usage analytics. It only contacts our servers for the account features and the free AI tier when you use them.",
  },
  {
    q: "Which databases does Stroke support?",
    a: `${SHIPPED_ENGINES.length} of them: PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle, CockroachDB, DuckDB, ClickHouse, Turso, Cloudflare D1, MongoDB, Redis, Valkey, DynamoDB, Elasticsearch, OpenSearch and more. The databases page lists them all.`,
  },
  {
    q: "Does Stroke see my credentials or data?",
    a: "No. Stroke connects to your databases straight from your computer, and passwords are kept in your OS keychain. Query results never pass through our servers. Synced connections are end-to-end encrypted.",
  },
  {
    q: "Can I read the source?",
    a: `Yes. The whole app is on GitHub under ${LICENSE_NAME}. Read it, audit it, build it, fork it.`,
  },
];
