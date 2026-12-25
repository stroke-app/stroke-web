/**
 * The long part of a /databases page: how Stroke works with that engine, what
 * to type to connect, and the questions people search for. Only what the app
 * does today. An engine without a guide shows the short page.
 */
export interface Guide {
  shot?: { src: string; alt: string; width: number; height: number };
  sections: { title: string; text: string[]; code?: string }[];
  faq: { q: string; a: string }[];
  /** Posts and pages to read next, as site paths. */
  next: { label: string; href: string }[];
}

const COST = (name: string) => ({
  q: `Is there a free ${name} GUI?`,
  a: `Yes. Stroke is free and open source under Apache-2.0, with every feature included. There is no trial, no license key and no account to make, and you can use it at work.`,
});

const COMPARE = {
  label: "The best database clients in 2026, compared",
  href: "/blog/best-database-client-2026",
};
const AGENTS = { label: "Let Claude or Cursor query it over MCP", href: "/docs/mcp" };
const BROWSER = {
  label: "Open a database in the browser",
  href: "/blog/open-a-database-in-the-browser",
};
const SHARE = { label: "Share a database with a link", href: "/features/share-a-database" };
const DIAGRAM = { label: "ER diagrams from a live schema", href: "/features/er-diagram" };

const shot = (name: string, alt: string, height = 1005) => ({
  src: `/shots/${name}.webp`,
  alt,
  width: 1600,
  height,
});

export const GUIDES: Record<string, Guide> = {
  mongodb: {
    shot: shot(
      "mongo",
      "Stroke with a MongoDB orders collection open: fields as columns with their types, a filter bar and the collection's indexes in the sidebar",
    ),
    sections: [
      {
        title: "Browse collections",
        text: [
          "Every database and collection is in the sidebar with its document count and its indexes. A collection opens as a grid with fields as columns and the BSON type beside each name. Nested documents and arrays stay whole, and any row opens as a document.",
          "Change a field where it is and Stroke keeps its type: an ObjectId stays an ObjectId and a Decimal128 stays a Decimal128.",
        ],
      },
      {
        title: "Filter the way you write it in mongosh",
        text: [
          "The filter bar takes shell syntax, with sort and projection beside it. ObjectId, ISODate and NumberLong work. Paste a 24 character id as plain text and it finds the ObjectId too, which is where an empty result usually comes from.",
        ],
        code: '{ status: "paid", total: { $gt: 50 }, createdAt: { $gte: ISODate("2026-12-01") } }',
      },
      {
        title: "Build an aggregation pipeline",
        text: [
          "Add stages one at a time and see the documents that come out of the pipeline. The console runs find, aggregate, distinct, countDocuments, and the insert, update and delete methods.",
        ],
        code: 'db.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $group: { _id: "$userId", total: { $sum: "$total" } } },\n  { $sort: { total: -1 } }\n])',
      },
      {
        title: "Find out why a query is slow",
        text: [
          "Explain shows whether MongoDB used an index or scanned the collection, and how many documents it read for the ones it returned. The index page lists every index and creates or drops one.",
        ],
      },
      {
        title: "See the schema you ended up with",
        text: [
          "MongoDB doesn't hold you to a schema, so Stroke reads a sample of documents and shows each field, its types and how often it is there. A field that is a string in some documents and a number in others stands out.",
        ],
      },
      {
        title: "Import and export",
        text: [
          "Import JSON, JSON Lines or CSV, with a preview before anything is written. Dotted CSV headers become nested fields. Export the documents you loaded, or only the ones you checked.",
        ],
      },
    ],
    faq: [
      COST("MongoDB"),
      {
        q: "Is there a MongoDB client for Windows?",
        a: "Yes. Stroke has an .exe and an .msi installer for 64-bit Windows, and it is in Scoop. The Mac and Linux builds have the same MongoDB features.",
      },
      {
        q: "Does it work with MongoDB Atlas?",
        a: "Yes. Copy the mongodb+srv:// address from Atlas, paste it into Stroke and connect. Your computer's IP address has to be on the Atlas access list, as with any client.",
      },
      {
        q: "How is it different from MongoDB Compass?",
        a: "Compass is made by MongoDB and opens MongoDB. Stroke opens MongoDB and 27 other databases in the same window, and has an AI agent and an MCP server. If MongoDB is the only database you use, try both.",
      },
      {
        q: "Can I use mongosh as well?",
        a: "Yes. A terminal tab opens mongosh already connected to the same database, if mongosh is installed.",
      },
    ],
    next: [
      { label: "Stroke and MongoDB Compass, compared", href: "/compare/mongodb-compass" },
      { label: "MongoDB next to your SQL databases", href: "/blog/mongodb-gui-client" },
      { label: "Run MongoDB locally in one click", href: "/blog/local-database-in-one-click" },
      AGENTS,
    ],
  },
  postgresql: {
    shot: shot("table", "A database table open in Stroke's data grid"),
    sections: [
      {
        title: "Connect to Postgres",
        text: [
          "Paste an address, a line from your .env file or a key=value string. Stroke fills in the form. SSL and SSH tunnels are in the same form.",
        ],
        code: "postgresql://app:secret@localhost:5432/shop?sslmode=require",
      },
      {
        title: "Browse and edit safely",
        text: [
          "A table with a million rows opens as fast as one with ten, because the rows come first and the count after. Edits, new rows and deletes wait in the grid until you apply them, and you can read the SQL first.",
          "JSONB opens as a tree, enums as a list, arrays as arrays, pgvector as an embedding and PostGIS geometry on a map.",
        ],
      },
      {
        title: "Write SQL and read the plan",
        text: [
          "Completion knows your tables, columns and foreign keys. EXPLAIN is drawn as a tree with the time spent in each node, so the sequential scan that costs you is easy to see.",
        ],
      },
      {
        title: "Look after the server",
        text: [
          "Roles and grants, row-level security, extensions, sequences and triggers have pages of their own. The advisor lists foreign keys without an index, unused indexes and tables without row-level security, each with the SQL that would fix it. It never runs that SQL itself.",
        ],
      },
      {
        title: "Back up and restore",
        text: [
          "Backups use pg_dump and pg_restore, with progress and a list of what failed. A dump can be previewed before you restore it.",
        ],
      },
    ],
    faq: [
      COST("PostgreSQL"),
      {
        q: "Is there a PostgreSQL GUI for Windows?",
        a: "Yes. Stroke has an .exe and an .msi installer for 64-bit Windows. It doesn't need Java or a local Postgres, and it can install psql for you if you want the terminal.",
      },
      {
        q: "How is Stroke different from pgAdmin?",
        a: "pgAdmin is made for PostgreSQL alone and has the deepest server administration. Stroke is a native app for daily work in many databases: browsing, editing, SQL, diagrams and AI. Many people keep both.",
      },
      {
        q: "Does it work with Neon, Supabase and Railway?",
        a: "Yes. Sign in to the provider from Stroke and pick a database. Neon, Supabase, Prisma Postgres, Nile and Railway work this way. Any other host works with its connection string.",
      },
      {
        q: "Can I stop myself from changing production?",
        a: "Yes. Set the connection to read-only and Stroke refuses every write, from the grid, the editor and the AI.",
      },
    ],
    next: [
      { label: "Choosing a PostgreSQL GUI client", href: "/blog/postgresql-gui-client" },
      { label: "Stroke and pgAdmin, compared", href: "/compare/pgadmin" },
      DIAGRAM,
      AGENTS,
    ],
  },
  mysql: {
    shot: shot("multi-result", "Stroke's SQL editor with two queries and their results in tabs"),
    sections: [
      {
        title: "Connect to MySQL",
        text: [
          "Paste an address or fill in the host, port and user. SSL and SSH tunnels are in the same form, for a server that only answers inside your network.",
        ],
        code: "mysql://app:secret@localhost:3306/shop",
      },
      {
        title: "Browse and edit",
        text: [
          "Filter with a form or with SQL, sort by several columns, and follow a foreign key by clicking it. Edits wait until you apply them, and the SQL you are about to run is written for MySQL. An enum column gives you its values to pick from.",
        ],
      },
      {
        title: "Write queries",
        text: [
          "Completion comes from your schema. Results of several statements open in tabs, the history is kept, and Stop cancels the query on the server. EXPLAIN is drawn as a tree.",
        ],
      },
      {
        title: "Back up and move data",
        text: [
          "Write a SQL dump of the schema, the data or both, for the tables you choose. Restore a .sql file with a result for each statement. Import CSV, and export to CSV, Excel, JSON, Parquet or INSERT statements.",
        ],
      },
    ],
    faq: [
      COST("MySQL"),
      {
        q: "Is Stroke an alternative to MySQL Workbench?",
        a: "For browsing, editing, queries, diagrams and dumps, yes. MySQL Workbench also has server administration and forward engineering from a drawn model, which Stroke doesn't.",
      },
      {
        q: "Does it work with PlanetScale and TiDB Cloud?",
        a: "Yes. Sign in from Stroke and pick a database. It creates the credentials it needs, so there is no password to copy.",
      },
      {
        q: "Does it open MariaDB too?",
        a: "Yes, with MariaDB's own client in the terminal tab.",
      },
    ],
    next: [
      { label: "Stroke for MariaDB", href: "/databases/mariadb" },
      { label: "Stroke and phpMyAdmin, compared", href: "/compare/phpmyadmin" },
      { label: "Stroke and HeidiSQL, compared", href: "/compare/heidisql" },
      COMPARE,
    ],
  },
  mariadb: {
    shot: shot("staged-insert", "A new row waiting to be applied in Stroke's data grid"),
    sections: [
      {
        title: "Connect to MariaDB",
        text: [
          "Use a mariadb:// or a mysql:// address, with SSL or an SSH tunnel if the server needs one. If MariaDB runs in Docker on your computer, Stroke finds the container and fills in its login.",
        ],
        code: "mariadb://app:secret@localhost:3306/shop",
      },
      {
        title: "Work with your tables",
        text: [
          "Tables open as a grid you can filter, sort and edit. Changes wait until you apply them, with the SQL there to read. Foreign keys are links, enums are lists, and long text and JSON open in a viewer.",
        ],
      },
      {
        title: "Write and check SQL",
        text: [
          "The editor completes from your schema and keeps a history. EXPLAIN is drawn as a tree. The AI writes for MariaDB when that is what you are connected to.",
        ],
      },
      {
        title: "Try it without a server",
        text: [
          "Press Cmd+K or Ctrl+K and start MariaDB 11 in Docker. Stroke connects to it when it is ready. It can also run a version of MariaDB on your computer without Docker.",
        ],
      },
    ],
    faq: [
      COST("MariaDB"),
      {
        q: "Is there a MariaDB GUI for Mac and Linux?",
        a: "Yes. Stroke runs on macOS, Windows and Linux with the same MariaDB features on each.",
      },
      {
        q: "Can I use a MySQL client with MariaDB?",
        a: "Mostly, because the two speak the same protocol. They differ in some types, functions and system tables, so Stroke checks which one it is talking to.",
      },
    ],
    next: [
      { label: "Stroke for MySQL", href: "/databases/mysql" },
      { label: "Stroke and HeidiSQL, compared", href: "/compare/heidisql" },
      { label: "A local database in one click", href: "/blog/local-database-in-one-click" },
      DIAGRAM,
    ],
  },
  sqlite: {
    shot: shot("erd", "An ER diagram drawn from a movie database in Stroke", 1004),
    sections: [
      {
        title: "Open a file",
        text: [
          "Drop a .db, .sqlite or .sqlite3 file on the window, or paste its path. Stroke also finds the SQLite file that Prisma or Drizzle in your project points at. There is nothing to install and no server to start.",
        ],
      },
      {
        title: "Browse and edit",
        text: [
          "Tables open as a grid with filters and sorting. Boolean columns show true and false, and are still written as 1 and 0. Edits wait until you apply them.",
        ],
      },
      {
        title: "Query, draw and export",
        text: [
          "The SQL editor completes from your schema and draws the query plan. The ER diagram comes from the foreign keys. Export a table to CSV, Excel, JSON, Parquet or SQL, or write a dump of the file.",
        ],
      },
      {
        title: "Or stay in the terminal",
        text: [
          "This opens the same file in your browser, on Mac, Windows and Linux, without installing the app.",
        ],
        code: "npx strokedb --web ./dev.db",
      },
    ],
    faq: [
      COST("SQLite"),
      {
        q: "How do I open a .db file?",
        a: "Install Stroke, open it and drop the file on the window. If it is a SQLite database you see its tables. With Node.js you can also run npx strokedb and the path of the file.",
      },
      {
        q: "Is my SQLite file uploaded anywhere?",
        a: "No. The app reads the file on your computer. The browser version reads it through a small program on your computer.",
      },
      {
        q: "Does it open Cloudflare D1 and Turso?",
        a: "Yes. Both are SQLite underneath, and Stroke signs in to each of them.",
      },
    ],
    next: [
      BROWSER,
      { label: "Stroke for Cloudflare D1", href: "/databases/cloudflare-d1" },
      { label: "Stroke for Turso", href: "/databases/turso" },
      DIAGRAM,
    ],
  },
  "cloudflare-d1": {
    sections: [
      {
        title: "Sign in and pick a database",
        text: [
          "Sign in with Cloudflare in your browser and every D1 database on every account you belong to is in a list. There is no database ID to look up. An API token works too, for an account you can't sign in to.",
        ],
      },
      {
        title: "More than the dashboard's table view",
        text: [
          "Browse, filter, sort and edit rows, with changes that wait until you apply them. The SQL editor completes from your schema and draws query plans. Create a new D1 database from the same place.",
        ],
      },
      {
        title: "See which migrations ran",
        text: [
          "Open your project's folder and Stroke lists its Wrangler, Drizzle or Prisma migrations: what has run on this database, what is pending, and the SQL of each.",
        ],
      },
      {
        title: "Backups and Time Travel",
        text: [
          "Write a SQL dump of the whole database or of some tables, and restore one. The D1 prompt in the terminal tab reads Time Travel bookmarks and restores to one of them.",
        ],
      },
      {
        title: "The local one too",
        text: [
          "wrangler dev keeps its database in a SQLite file inside your project's .wrangler folder. Stroke finds and opens it, so you can look at local and live data side by side.",
        ],
      },
    ],
    faq: [
      COST("Cloudflare D1"),
      {
        q: "How do I view the data in a Cloudflare D1 database?",
        a: "The Cloudflare dashboard shows tables and has a console, and wrangler d1 execute runs SQL from the terminal. Stroke signs in to Cloudflare and opens the database as an app, with filters, editing, plans and exports.",
      },
      {
        q: "Can I put a D1 admin page in my Worker?",
        a: "Yes. The stroke-studio package mounts a database studio on a route of your Worker, with its own sign-in. demo.stroke.click is one of them, running on D1.",
      },
      {
        q: "Does Stroke use my D1 row reads?",
        a: "Yes, like any client: Cloudflare counts the rows a query reads. Stroke loads a page at a time and counts many tables in one request.",
      },
    ],
    next: [
      { label: "Cloudflare D1 GUI & Workers studio guide", href: "/blog/cloudflare-d1-gui-client" },
      { label: "Add a studio to a Cloudflare Worker", href: "/docs/sdk/cloudflare-workers" },
      { label: "See the D1 demo", href: "https://demo.stroke.click" },
      { label: "Stroke for SQLite", href: "/databases/sqlite" },
      AGENTS,
    ],
  },
  "sql-server": {
    shot: shot("query-plan", "A query plan drawn as a tree in Stroke"),
    sections: [
      {
        title: "SQL Server without Windows",
        text: [
          "SQL Server Management Studio runs on Windows only. Stroke is the same app on macOS, Windows and Linux. Paste a sqlserver:// address, a JDBC string or the ADO.NET string from your appsettings.json.",
        ],
        code: "Server=localhost,1433;Database=Shop;User Id=sa;Password=secret;TrustServerCertificate=true",
      },
      {
        title: "Browse, edit and query",
        text: [
          "Schemas, tables, views and row counts are in the sidebar. Rows are edited in the grid and applied together. The editor completes T-SQL from your schema, and plans are drawn as a tree. sqlcmd opens in a terminal tab.",
        ],
      },
      {
        title: "Run one locally",
        text: [
          "Press Cmd+K or Ctrl+K and start SQL Server 2022 in Docker. Stroke connects when it is ready.",
        ],
      },
    ],
    faq: [
      COST("SQL Server"),
      {
        q: "Is there an SSMS for Mac?",
        a: "Microsoft doesn't make SQL Server Management Studio for macOS. Stroke covers browsing, editing, T-SQL and plans on a Mac. It doesn't manage SQL Server Agent jobs or replication.",
      },
    ],
    next: [
      { label: "A database GUI for Mac", href: "/blog/database-gui-for-mac" },
      DIAGRAM,
      COMPARE,
      AGENTS,
    ],
  },
  redis: {
    shot: shot("redis-keys", "Redis keys in Stroke with their type, time to live and size", 1004),
    sections: [
      {
        title: "Connect to Redis",
        text: [
          "Paste a redis:// address, or rediss:// for TLS. Sign in to Railway or use an API key for Upstash to pick a database from a list.",
        ],
        code: "rediss://default:secret@redis.example.com:6379/0",
      },
      {
        title: "Find keys",
        text: [
          "Search by pattern. The list shows each key's type, time to live and size. It reads with SCAN and not KEYS, so a big server isn't blocked while you look.",
        ],
      },
      {
        title: "Edit values",
        text: [
          "Strings, hashes, lists, sets and sorted sets each have an editor. Changes to several keys are applied together.",
        ],
      },
      {
        title: "Watch the server",
        text: [
          "The overview shows what the server is doing. The slow log, connected clients and pub/sub have pages of their own, and redis-cli opens in a terminal tab.",
        ],
      },
    ],
    faq: [
      COST("Redis"),
      {
        q: "Does it work with Valkey?",
        a: "Yes. Valkey has the same key list, editors and server pages.",
      },
      {
        q: "How is it different from Redis Insight?",
        a: "Redis Insight is made by Redis and goes deeper into Redis modules. Stroke opens Redis next to your SQL and document databases in one app.",
      },
    ],
    next: [
      { label: "Stroke and Redis Insight, compared", href: "/compare/redis-insight" },
      { label: "Stroke for Valkey", href: "/databases/valkey" },
      { label: "A local database in one click", href: "/blog/local-database-in-one-click" },
      COMPARE,
    ],
  },
  oracle: {
    shot: shot("json-path", "A query result as JSON beside an Oracle schema tree in Stroke"),
    sections: [
      {
        title: "Connect to Oracle",
        text: [
          "Use a host, port and service name, a SID, an Easy Connect string or the JDBC address from your app. Oracle 12c and later work. Stroke needs Oracle Instant Client, a free download, and looks for it in the usual folders.",
        ],
        code: "oracle://app:secret@localhost:1521/FREEPDB1",
      },
      {
        title: "SQL and PL/SQL",
        text: [
          "Run scripts with PL/SQL blocks, and stop a statement while it runs. SQL*Plus or SQLcl opens in a terminal tab.",
        ],
      },
      {
        title: "Browse without the noise",
        text: [
          "Oracle's own schemas are kept out of the way until you ask for them. Rows can be edited in tables with a primary key.",
        ],
      },
    ],
    faq: [
      COST("Oracle"),
      {
        q: "Is there an Oracle client for Mac?",
        a: "Yes. Stroke runs on Apple Silicon and Intel Macs. Install Oracle Instant Client for your chip, then connect with a host, port and service name.",
      },
      {
        q: "Is it an alternative to SQL Developer?",
        a: "For browsing, editing and queries, yes, and it doesn't need Java. SQL Developer has more for administration and for debugging PL/SQL.",
      },
    ],
    next: [
      { label: "How to connect to Oracle from a Mac", href: "/blog/connect-to-oracle-from-mac" },
      DIAGRAM,
      COMPARE,
      AGENTS,
    ],
  },
  turso: {
    sections: [
      {
        title: "Sign in to Turso",
        text: [
          "Sign in from Stroke, pick a database, and it creates the token for you. For a libSQL server of your own, paste its address with the token.",
        ],
        code: "libsql://shop-you.turso.io",
      },
      {
        title: "The same tools as SQLite",
        text: [
          "Browse and edit rows, write SQL with completion, draw the schema, and read query plans. Backups and restores work on Turso and libSQL as well. The Turso CLI opens in a terminal tab.",
        ],
      },
      {
        title: "Made for a remote database",
        text: [
          "Each request to Turso is a trip over the network. Stroke counts many tables in one request and deletes rows in groups, so a page doesn't take dozens of trips.",
        ],
      },
    ],
    faq: [
      COST("Turso"),
      {
        q: "Can I run libSQL locally?",
        a: "Yes. Start a libSQL server in Docker from the command palette, and Stroke connects to it.",
      },
    ],
    next: [
      { label: "Stroke for SQLite", href: "/databases/sqlite" },
      { label: "Add a studio to an app on Turso", href: "/docs/sdk/turso" },
      { label: "Stroke and Drizzle Studio, compared", href: "/compare/drizzle-studio" },
      SHARE,
    ],
  },
  dynamodb: {
    shot: shot("dynamodb-connect", "The DynamoDB connection form in Stroke"),
    sections: [
      {
        title: "Connect to DynamoDB",
        text: [
          "Use a profile from your AWS config, a pair of keys, or the address of DynamoDB Local. Tables are in the sidebar and items open in a grid.",
        ],
      },
      {
        title: "Query with PartiQL",
        text: [
          "The editor runs PartiQL, which is close to SQL. Put the partition key in the WHERE clause: without it DynamoDB scans the whole table, and you pay for every item it reads.",
        ],
        code: 'SELECT * FROM "orders" WHERE "customerId" = \'c_42\'',
      },
      {
        title: "Test against a local copy",
        text: [
          "Start DynamoDB Local in Docker from the command palette. It costs nothing, and your real tables stay out of it.",
        ],
      },
    ],
    faq: [
      COST("DynamoDB"),
      {
        q: "Does Stroke store my AWS keys?",
        a: "Keys you type are kept in your operating system's keychain. With a profile, Stroke reads the AWS config you already have.",
      },
    ],
    next: [
      { label: "Stroke for MongoDB", href: "/databases/mongodb" },
      { label: "A local database in one click", href: "/blog/local-database-in-one-click" },
      COMPARE,
      AGENTS,
    ],
  },
  duckdb: {
    shot: shot("chart-bar", "A query result as a bar chart in Stroke", 1004),
    sections: [
      {
        title: "Open a DuckDB file",
        text: [
          "Paste the path of a .duckdb file and its tables and views are in the sidebar. DuckDB runs inside Stroke, so there is no server and no DuckDB to install.",
        ],
      },
      {
        title: "Query files where they are",
        text: [
          "DuckDB reads a CSV file by its path, so a folder of exports can be queried without an import.",
        ],
        code: "SELECT country, sum(total) AS total\nFROM 'orders/*.csv'\nGROUP BY country\nORDER BY total DESC",
      },
      {
        title: "Chart the result",
        text: [
          "Turn a result into a bar, line, area or pie chart, or a map by country, and pin it to a dashboard. Plans are drawn as a tree.",
        ],
      },
    ],
    faq: [
      COST("DuckDB"),
      {
        q: "Does DuckDB have a GUI?",
        a: "DuckDB ships a local web UI that you start from its command line. Stroke is a desktop app that opens DuckDB files next to your other databases.",
      },
    ],
    next: [
      { label: "Stroke for ClickHouse", href: "/databases/clickhouse" },
      { label: "Stroke for SQLite", href: "/databases/sqlite" },
      COMPARE,
      AGENTS,
    ],
  },
  clickhouse: {
    shot: shot("chart-types", "Chart types for a query result in Stroke"),
    sections: [
      {
        title: "Connect to ClickHouse",
        text: [
          "Stroke uses the HTTP interface: port 8123, or 8443 with TLS, which is what ClickHouse Cloud gives you.",
        ],
        code: "https://default:secret@abc123.clickhouse.cloud:8443",
      },
      {
        title: "Look at big tables cheaply",
        text: [
          "Row counts come from ClickHouse's system tables and not from a scan, so opening a table with billions of rows costs one small read.",
        ],
      },
      {
        title: "From query to chart",
        text: [
          "Write SQL with completion, read the plan, draw the result as a chart, and pin it to a dashboard that refreshes by itself.",
        ],
      },
    ],
    faq: [
      COST("ClickHouse"),
      {
        q: "Is there a ClickHouse desktop client?",
        a: "Yes. ClickHouse has a web page for queries on the server itself. Stroke is a desktop app for macOS, Windows and Linux with saved connections, a grid and charts.",
      },
    ],
    next: [
      { label: "Stroke for DuckDB", href: "/databases/duckdb" },
      { label: "Stroke for BigQuery", href: "/databases/bigquery" },
      COMPARE,
      AGENTS,
    ],
  },
};

/** What each download page says about using databases on that system. */
export const OS_GUIDES: Record<"macos" | "windows" | "linux", Guide> = {
  macos: {
    sections: [
      {
        title: "One app for the databases on your Mac",
        text: [
          "Stroke opens PostgreSQL, MySQL, MariaDB, SQLite, MongoDB, Redis, SQL Server, Oracle and more in one window. It doesn't need Java. Passwords are kept in the macOS Keychain, and every view has a shortcut.",
        ],
      },
      {
        title: "Run a database on a Mac",
        text: [
          "To work on a Mac without a server, start one from Stroke. It runs PostgreSQL, MySQL, MariaDB, Redis or MongoDB on your computer in the version you pick, or starts one of 18 databases in Docker. It connects when the database is ready.",
        ],
      },
      {
        title: "Open what is already there",
        text: [
          "Stroke finds databases that Homebrew, Postgres.app or Docker already run on your Mac, and the SQLite file your project uses.",
        ],
      },
    ],
    faq: [
      {
        q: "What is a good free database viewer and client for Mac?",
        a: "Stroke is a free, open-source native database viewer for macOS (Apple Silicon and Intel) that opens PostgreSQL, Cloudflare D1, MySQL, SQLite, MongoDB, Redis, and 22+ other databases without Java or Electron. Beekeeper Studio Community and DBeaver Community are free as well. The guide to database clients compares them side by side.",
      },
      {
        q: "Can I use SQL Server on a Mac?",
        a: "Yes. SQL Server itself runs in Docker, which Stroke can start for you, and Stroke is the client.",
      },
      {
        q: "Does it run on Apple Silicon?",
        a: "Yes. There is a build for Apple Silicon and one for Intel.",
      },
    ],
    next: [
      { label: "What makes a good database GUI for Mac", href: "/blog/database-gui-for-mac" },
      { label: "PostgreSQL GUI", href: "/databases/postgresql" },
      { label: "MongoDB GUI", href: "/databases/mongodb" },
      COMPARE,
    ],
  },
  windows: {
    sections: [
      {
        title: "A PostgreSQL GUI for Windows",
        text: [
          "Paste a connection string and browse, edit and query Postgres. EXPLAIN is drawn as a tree. If you want psql too, Stroke installs it for you through winget and opens it in a tab.",
        ],
        code: "postgresql://postgres:secret@localhost:5432/postgres",
      },
      {
        title: "A MongoDB client for Windows",
        text: [
          "Collections open as a grid with their field types. Filter with mongosh syntax, build aggregation pipelines, manage indexes and import JSON or CSV. Atlas works with its mongodb+srv:// address.",
        ],
      },
      {
        title: "MySQL, SQL Server, SQLite and the rest",
        text: [
          "They open in the same window, 28 databases in all. Passwords are kept in Windows Credential Manager.",
        ],
      },
    ],
    faq: [
      {
        q: "Is there a free PostgreSQL GUI tool for Windows?",
        a: "Yes. Stroke is free and open source, with an .exe and an .msi installer. pgAdmin is free too, and is made for PostgreSQL alone.",
      },
      {
        q: "Is there a free MongoDB client for Windows?",
        a: "Yes. Stroke opens MongoDB on Windows next to your SQL databases. MongoDB Compass is the client MongoDB makes, also free.",
      },
      {
        q: "Can I install it for a whole company?",
        a: "Use the .msi with Group Policy or Intune. There are no seats and no license keys.",
      },
    ],
    next: [
      { label: "PostgreSQL GUI", href: "/databases/postgresql" },
      { label: "MongoDB GUI", href: "/databases/mongodb" },
      { label: "SQL Server GUI", href: "/databases/sql-server" },
      COMPARE,
    ],
  },
  linux: {
    sections: [
      {
        title: "A native PostgreSQL and multi-database client for Linux",
        text: [
          "Stroke opens PostgreSQL, MySQL, MariaDB, SQLite, Cloudflare D1, MongoDB, Redis and 21 more in one native Linux app — no Java runtime and no Electron overhead. It runs on Wayland and X11, matches your desktop window controls, and stores passwords in your desktop keyring (Secret Service).",
        ],
      },
      {
        title: "PostgreSQL on Linux, with psql in a tab",
        text: [
          "Browse every Postgres schema, inspect Row-Level Security, roles, JSONB trees, pgvector embeddings, and PostGIS maps, review staged edits in one transaction, read EXPLAIN ANALYZE trees, and open a signed-in psql terminal tab whenever you want the shell.",
        ],
        code: "yay -S stroke-bin # or download the AppImage, .deb, or .rpm",
      },
      {
        title: "Databases in Docker",
        text: [
          "Stroke lists the database containers on your computer with their logins filled in. It can also start one of 18 databases in Docker and connect to it.",
        ],
      },
    ],
    faq: [
      {
        q: "What is a good free PostgreSQL client for Linux?",
        a: "Stroke is a free, open-source native PostgreSQL client for Linux available as an AppImage, .deb (Ubuntu/Debian), .rpm (Fedora/RHEL), and Arch AUR (stroke-bin). DBeaver Community, Beekeeper Studio Community, and pgAdmin are also free on Linux; the database client comparison puts them side by side.",
      },
      { q: "Is it in the Arch User Repository?", a: "Yes, as stroke-bin." },
      {
        q: "Does it run on Wayland and X11?",
        a: "Yes. Stroke runs natively on both Wayland and X11 and stores credentials in your desktop Secret Service keyring.",
      },
    ],
    next: [
      { label: "PostgreSQL GUI", href: "/databases/postgresql" },
      { label: "Cloudflare D1 GUI", href: "/databases/cloudflare-d1" },
      { label: "MariaDB GUI", href: "/databases/mariadb" },
      { label: "Open source database clients", href: "/blog/open-source-database-clients" },
      COMPARE,
    ],
  },
};
