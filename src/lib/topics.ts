import type { Guide } from "#/lib/engine-guides";
import { SHIPPED_ENGINES } from "#/lib/engines";

/**
 * One page for each thing people look for a tool to do, at /features/<slug>.
 * Each says what Stroke does today, how to start, and where it stops.
 */
export interface Topic extends Guide {
  slug: string;
  /** In lists and the footer. */
  name: string;
  /** The title in search results, without the site name. */
  title: string;
  description: string;
  heading: string;
  sub: string;
  lede: string;
}

export const TOPICS: Topic[] = [
  {
    slug: "share-a-database",
    name: "Share a database",
    title: "Share a database with a link, read-only and encrypted",
    description:
      "Send a link and someone else can browse your PostgreSQL, MySQL or SQLite database in their browser. No upload, no open port, end-to-end encrypted and read-only by default.",
    heading: "Share a database with a link.",
    sub: "It stays on your computer.",
    lede: "A teammate wants to look at your local data. Send a link and they get the tables, the rows and a SQL console in their browser, on a laptop or a phone.",
    sections: [
      {
        title: "Start a share",
        text: [
          "Run this in a project. It finds the database from your .env file, or you can name one. It prints a link that works until you press Ctrl+C.",
          "The desktop app does the same: turn on Settings, Labs, Share as a web studio.",
        ],
        code: "npx strokedb --share",
      },
      {
        title: "Nothing is uploaded",
        text: [
          "Your computer opens one connection out to a relay, and the other person's browser talks to that. There is no port to open and no tunnel to set up, and it works behind home and office routers.",
          "Requests and rows are encrypted with AES-256-GCM. The key is in the part of the link after the #, which browsers never send to a server. The relay passes on bytes it can't read.",
        ],
      },
      {
        title: "Read-only unless you say so",
        text: [
          "A share accepts one statement at a time, and it has to be one that reads. The database checks as well: each statement runs in a read-only transaction. Add --write if the other person should be able to edit.",
        ],
        code: "npx strokedb --share --write postgres://localhost/shop",
      },
      {
        title: "Look at it together",
        text: [
          "Everyone on a link sees the others: the cell each one is on and what they type before saving. A saved change reloads the table for the rest.",
        ],
      },
      {
        title: "What to know first",
        text: [
          "Anyone with the link can read the whole database while you share it, so send it the way you would send a password. The share stops when your computer sleeps. For something permanent, put the studio on a route of your own backend.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I share a local database with someone?",
        a: "Run npx strokedb --share in the project and send the link it prints. They open it in a browser and need no software, account or access to your network.",
      },
      {
        q: "Can I share a database without giving out the password?",
        a: "Yes. The link holds a key for the share and not your connection string. Stopping the share ends the access.",
      },
      { q: "Which databases can be shared?", a: "PostgreSQL, MySQL, MariaDB and SQLite." },
      {
        q: "Is it safe for production data?",
        a: "The transport is encrypted from end to end and the share is read-only by default, but the person with the link sees real rows. Use a copy without personal data when you can.",
      },
    ],
    next: [
      { label: "How sharing works, with figures", href: "/blog/how-shared-studios-work" },
      { label: "The web studio", href: "/studio" },
      { label: "A studio in your own app", href: "/sdk" },
      { label: "Security", href: "/security" },
    ],
  },
  {
    slug: "er-diagram",
    name: "ER diagrams",
    title: "Free ER diagram tool: draw a schema from a live database",
    description:
      "Connect to PostgreSQL, MySQL, SQLite or SQL Server and get an ER diagram with keys and relations. Export it as Mermaid or DDL. Free and open source, for Mac, Windows and Linux.",
    heading: "ER diagrams from a live database.",
    sub: "Nothing to draw by hand.",
    lede: "Connect to a database and open the schema diagram. Stroke reads the tables and foreign keys and lays them out, so the picture matches what is really there.",
    shot: {
      src: "/shots/erd.webp",
      width: 1600,
      height: 1004,
      alt: "An ER diagram of a movie database in Stroke: genres, movies, people and the tables that link them",
    },
    sections: [
      {
        title: "Tables, keys and relations",
        text: [
          "Each table is drawn with its columns and types. Primary and foreign keys are marked, and the lines say whether a relation is one to many or one to one. Search for a table, or show only the ones a few steps from it.",
        ],
      },
      {
        title: "Large schemas",
        text: [
          "Tables and lines are placed in one pass and a line never runs through a table. A schema with 135 tables is laid out in under a second. The layout is remembered, so it opens at once next time.",
        ],
      },
      {
        title: "Mermaid for your README",
        text: [
          "The same schema is available as Mermaid source with a preview beside it. Paste it into a README or a pull request and GitHub draws it.",
        ],
        code: "erDiagram\n  users ||--o{ orders : places\n  orders ||--|{ order_items : contains\n  products ||--o{ order_items : listed_in",
      },
      {
        title: "Other ways to read it",
        text: [
          "Switch the page to a tree, a data dictionary with every column, or the DDL that creates the tables. The schema timeline keeps snapshots and shows what changed between two of them, with the SQL to get from one to the other.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I generate an ER diagram from an existing database?",
        a: "Open the database in Stroke and choose Schema Diagram. It reads the tables and foreign keys and draws them. It needs no export and no script.",
      },
      {
        q: "What if my tables have no foreign keys?",
        a: "The tables are drawn without lines, because the database holds nothing that says how they relate.",
      },
      {
        q: "Can I design a new database in it?",
        a: "Not by drawing. The diagram shows an existing schema. You can edit the Mermaid source as a diagram of its own, and create tables with SQL or a form.",
      },
      {
        q: "Is it free?",
        a: "Yes. Stroke is open source under Apache-2.0 and every feature is included.",
      },
    ],
    next: [
      { label: "Document a database", href: "/features/database-documentation" },
      { label: "Stroke for PostgreSQL", href: "/databases/postgresql" },
      { label: "Stroke for MySQL", href: "/databases/mysql" },
      { label: "Every feature", href: "/features" },
    ],
  },
  {
    slug: "database-documentation",
    name: "Database documentation",
    title: "Database documentation tool: a reference made from your schema",
    description:
      "Turn a live database into a reference people can read: every table, column, type and relation, searchable, on a route of your own site. Free and open source.",
    heading: "Database documentation.",
    sub: "Made from the schema, so it stays true.",
    lede: "A wiki page about your tables is out of date after the next migration. Stroke reads the database each time, so the reference always shows the tables as they are.",
    sections: [
      {
        title: "On your own site",
        text: [
          "The stroke-studio package puts a reference on a route of your backend. Each table has its columns, links and indexes, and code to read and change it in SQL, Drizzle, Prisma, Kysely, Node.js or Python. It works with PostgreSQL, MySQL, MariaDB and SQLite.",
          "It takes descriptions from the comments in your database, or from notes you write beside it. It shows how the database is made and none of its rows.",
        ],
        code: "import { createReference } from 'stroke-studio'\n\nexport const docs = createReference({\n  db: process.env.DATABASE_URL,\n  password: process.env.DOCS_PASSWORD,\n  notes: { orders: 'One for each checkout.' },\n})",
      },
      {
        title: "In the desktop app",
        text: [
          "The data dictionary lists every column of every table with its type, whether it can be empty, and what it points at. The same page shows the schema as a diagram, as Mermaid and as DDL.",
        ],
      },
      {
        title: "For your coding agent",
        text: [
          "An agent that guesses column names writes broken queries. Over MCP it can ask Stroke for the tables and their columns, and read the ones it needs before it writes SQL.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I document an existing database?",
        a: "Add comments to the tables and columns that need explaining, then point a tool at the schema instead of copying it. Stroke makes a data dictionary in the app and a searchable reference on your own site.",
      },
      {
        q: "What is a data dictionary?",
        a: "A list of every table and column in a database, with the type of each column, whether it can be empty, and what it refers to.",
      },
      {
        q: "Can the reference be private?",
        a: "Yes. It uses the sign-in you give it: a password, or a function that reads your app's own session.",
      },
    ],
    next: [
      { label: "Set up a database reference", href: "/docs/sdk/reference" },
      { label: "ER diagrams", href: "/features/er-diagram" },
      { label: "The Studio SDK", href: "/sdk" },
      { label: "MCP for agents", href: "/docs/mcp" },
    ],
  },
  {
    slug: "ai-database-client",
    name: "AI database client",
    title: "AI database client: ask in plain words, read the SQL it runs",
    description:
      "A database client with an AI agent that reads your schema, writes the query for your database, runs it and shows the result. Free tier, your own key, or a local model.",
    heading: "An AI database client.",
    sub: "It shows the query it ran.",
    lede: "Ask a question about your data. The agent reads the schema, writes a query for the database you are on, runs it, and answers with the rows or a chart.",
    shot: {
      src: "/shots/ai-chat.webp",
      width: 1600,
      height: 1004,
      alt: "The AI chat in Stroke after creating a movie database, with a summary and an ER diagram of the new schema",
    },
    sections: [
      {
        title: "It writes for your database",
        text: [
          "The agent looks at the real tables before it writes. On Postgres it writes Postgres, on MySQL it writes MySQL, and on MongoDB it writes a MongoDB query and not SQL.",
        ],
      },
      {
        title: "You set what it may do",
        text: [
          "Each connection has a level: read only, read and write, modify the schema, or full access. Stroke refuses a statement above the level, whatever the model sends. Below full access, a destructive statement asks you first.",
        ],
      },
      {
        title: "Use the model you like",
        text: [
          "There is a free tier with no key. You can add a key for any provider with an OpenAI-compatible API, sign in with GitHub Copilot, use the Claude Code or Codex you have installed, or run a local model with Ollama or LM Studio. With a local model, nothing you ask leaves your computer.",
        ],
      },
      {
        title: "Or bring your own agent",
        text: [
          "Stroke runs an MCP server on your computer. Add it to Claude Code, Codex, Cursor or Claude Desktop and they can query the databases you have open, at the same levels.",
        ],
        code: "claude mcp add --transport http stroke http://127.0.0.1:4319/mcp",
      },
    ],
    faq: [
      {
        q: "Can ChatGPT or Claude query my database?",
        a: "Claude Code, Claude Desktop, Codex, Cursor and other MCP clients can, through the MCP server in Stroke. You choose the access level for each connection.",
      },
      {
        q: "Is it safe to let an AI query my database?",
        a: "Start with read only. Stroke checks each statement itself, so the limit doesn't depend on the model behaving. For production, also connect with a database user that can only read.",
      },
      {
        q: "Does the AI see my data?",
        a: "The model you choose gets your question, the parts of the schema it asks for, and the results it reads. With a hosted model those go to its provider. With a local model they stay on your computer.",
      },
      {
        q: "Do I need an API key?",
        a: "No. The free tier works without one. A key of your own is optional.",
      },
    ],
    next: [
      { label: "Set up the MCP server", href: "/docs/mcp" },
      {
        label: "Four ways to give an agent your database",
        href: "/blog/give-ai-agents-database-access",
      },
      { label: "What an agentic database client is", href: "/blog/agentic-database-client" },
      { label: "The skill for agents", href: "/skill" },
    ],
  },
  {
    slug: "integrations",
    name: "Integrations",
    title: "Database client integrations: Neon, Supabase, Cloudflare, Prisma, Claude",
    description:
      "What Stroke works with: sign in to Neon, Supabase, PlanetScale, Turso and Cloudflare, read Prisma and Drizzle migrations, connect Claude Code and Cursor, open Snowflake and BigQuery.",
    heading: "Integrations.",
    sub: "Hosts, ORMs, agents and warehouses.",
    lede: "Stroke connects to what a project already uses, so there are fewer connection strings to copy and fewer tools to keep open.",
    sections: [
      {
        title: "Database hosts",
        text: [
          "Sign in to Neon, Supabase, PlanetScale, Prisma Postgres, TiDB Cloud, Turso, Railway, Nile, Convex or Cloudflare in your browser, then pick a database from the list. Where the host allows it, Stroke makes the credentials for you. Upstash and PostHog connect with an API key.",
        ],
      },
      {
        title: "ORMs and migrations",
        text: [
          "Open a project folder and Stroke lists its Prisma, Drizzle or Wrangler migrations: what ran on this database, what is pending and what failed. It can also write the live schema out as Prisma or Drizzle code.",
        ],
      },
      {
        title: "Coding agents",
        text: [
          "Claude Code, Codex, Cursor, Claude Desktop and any other MCP client can query the databases you open, at an access level you set. The Stroke skill is one file that teaches an agent how.",
        ],
        code: "npx strokedb mcp",
      },
      {
        title: "Warehouses and business systems",
        text: [
          "Snowflake and BigQuery are built in, in beta. IBM Db2, SAP HANA, SAP ASE, Teradata, Databricks, Redshift, Trino and others connect through the vendor's ODBC driver, also in beta.",
        ],
      },
      {
        title: "Your own backend",
        text: [
          "The stroke-studio package adds a database studio to Next.js, SvelteKit, Nuxt, Astro, Hono, Express, Fastify, NestJS and more, with the sign-in your app has.",
        ],
      },
      {
        title: "Your computer",
        text: [
          "Stroke finds databases that run in Docker or on their own, and starts one of 18 in Docker for you. Passwords go to the macOS Keychain, Windows Credential Manager or the Linux keyring.",
        ],
      },
    ],
    faq: [
      {
        q: "Which databases does Stroke connect to?",
        a: `${SHIPPED_ENGINES.length} are built in, among them PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle, MongoDB, Redis, ClickHouse, DuckDB, DynamoDB, Snowflake and BigQuery. More connect through ODBC.`,
      },
      {
        q: "Does it work with a host that isn't on the list?",
        a: "Yes. Paste the connection string. Signing in is a shortcut and not a requirement.",
      },
      {
        q: "Do the hosts get access to my computer?",
        a: "No. You sign in on the host's own page, and Stroke connects from your computer straight to the database.",
      },
    ],
    next: [
      { label: "Every database", href: "/databases" },
      { label: "Frameworks for the SDK", href: "/docs/sdk" },
      { label: "ODBC databases", href: "/docs/odbc" },
      { label: "MCP for agents", href: "/docs/mcp" },
    ],
  },
  {
    slug: "for-teams",
    name: "For teams",
    title: "Database access for a team: support, analysts and developers",
    description:
      "Give people at work a safe way to look at the database: read-only by default, your own sign-in, and a hook to log what ran. Free, open source and on your own server.",
    heading: "Database access for a team.",
    sub: "On your server, behind your sign-in.",
    lede: "Support needs to look up an order. An analyst needs one number. Neither should have the production password. Put a studio on a route of your own backend and decide who gets in.",
    sections: [
      {
        title: "A page on your own backend",
        text: [
          "The stroke-studio package mounts on one route of the app you already run. The database password stays on the server, and nothing goes through a service of mine.",
        ],
        code: "npm install stroke-studio\nnpx stroke-studio init",
      },
      {
        title: "Your sign-in decides",
        text: [
          "Pass a function that reads your app's session. It says who gets in and who may write, person by person. Everyone starts read-only.",
        ],
        code: "auth: async (request) => {\n  const user = await getUser(request)\n  return user?.staff && { user: user.email, write: user.role === 'admin' }\n}",
      },
      {
        title: "Know what ran",
        text: [
          "The onQuery hook gets every edit and every statement from the SQL console, with who ran it and how long it took, so you can send it to the logs you already keep.",
        ],
      },
      {
        title: "On people's own computers",
        text: [
          "The desktop app is free for work, with no seats to count. The MSI installs through Group Policy or Intune. A read-only connection refuses every write, from the grid, the editor and the AI.",
        ],
      },
      {
        title: "What it doesn't do",
        text: [
          "The desktop app has no admin console, no single sign-on of its own and no approval workflow for changes. If you need those, look at a tool made for database governance.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I give someone read-only access to a database?",
        a: "Create a database user that can only SELECT, and use it for a studio on your backend, which is read-only by default. Then two separate things have to fail before anything can be changed.",
      },
      {
        q: "What does it cost for a company?",
        a: "Nothing. The app and the SDK are open source under Apache-2.0, which allows commercial use. Sponsoring is optional.",
      },
      {
        q: "Does company data pass through Stroke's servers?",
        a: "Not with the SDK or the desktop app: they talk to your database directly. A shared link passes through a relay, encrypted with a key the relay doesn't have.",
      },
    ],
    next: [
      { label: "Sign-in and roles in the SDK", href: "/docs/sdk/sign-in" },
      { label: "Running it in production", href: "/docs/sdk/production" },
      { label: "Share a database with a link", href: "/features/share-a-database" },
      { label: "Security", href: "/security" },
    ],
  },
];

export const topicBySlug = (slug: string) => TOPICS.find((t) => t.slug === slug);
