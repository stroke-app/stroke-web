---
title: A native Cloudflare D1 GUI client and Workers database studio
description: Browse, edit, query, migrate, and back up Cloudflare D1 databases from a free native desktop app on Mac, Windows, and Linux — or embed a zero-dependency D1 studio directly in your Cloudflare Worker.
date: 2026-12-24
topic: How-to
tags: Cloudflare D1, Database client, Studio SDK, Workers
---

Cloudflare D1 is fast to create and easy to bind to a Worker, but inspecting real rows, reviewing staged edits, or exporting a clean `.sql` backup usually means juggling the Cloudflare dashboard and `wrangler d1 execute` commands.

Stroke solves both halves of the Cloudflare D1 workflow: a **free, open-source native desktop client** for macOS, Windows, and Linux, and an **embeddable browser studio SDK** (`stroke-studio`) that runs straight inside a Cloudflare Worker.

## Connect to Cloudflare D1 in one click

In the Stroke desktop app, choose **New connection → Cloudflare D1** and sign in with Cloudflare. There are no API keys to generate or copy.

- **Every D1 database on your account** shows up immediately, and you can switch databases from the status bar.
- **Create new D1 databases** straight from Stroke without leaving the app.
- **Stage edits before they run:** change cells, insert rows, or delete rows in the grid, preview the generated SQL, and apply them together.
- **SQLite SQL editor with schema awareness:** autocomplete tables and columns, keep query history, draw ER schema diagrams, and chart query results.
- **Migrations view:** see which Wrangler, Drizzle, or Prisma migrations have already run on D1 and which are still pending.

## Back up Cloudflare D1 — and restore into Postgres or SQLite

Stroke exports any Cloudflare D1 database (schema and data, or selected tables) into a single `.sql` file with live progress and cancellation. You can restore that `.sql` dump into another D1 database, a local SQLite file, or even a PostgreSQL server.

## Embed a Cloudflare D1 studio inside your Worker

If your team wants a browser-based D1 studio behind your own authentication, install the zero-dependency [`stroke-studio`](/sdk) package and point it at your `env.DB` binding:

```ts
import { createStudio } from "stroke-studio";

export default createStudio({
  db: (env) => env.DB,
  auth: (request, env) => request.headers.get("authorization") === `Bearer ${env.STUDIO_TOKEN}`,
});
```

The same package also mounts on **Cloudflare Durable Objects** (`this.ctx.storage`) and **Cloudflare Hyperdrive** (`env.HYPERDRIVE.connectionString`), and includes `createReference` for auto-generated table documentation with SQL, Drizzle, Prisma, and Kysely snippets.

You can try a live, read-only Cloudflare D1 studio right now at [demo.stroke.click](https://demo.stroke.click), or read the full [Cloudflare Workers & D1 SDK guide](/docs/sdk/cloudflare).

## Let Claude Code, Cursor, and Codex read your D1 schema

Both the desktop app and `stroke-studio` include a built-in **MCP server** and **AI skills**:

- In the desktop app, turn on [MCP for agents](/docs/mcp) and set your Cloudflare D1 connection to read-only or read-write so Claude Code, Codex, or Cursor can inspect tables and run queries safely.
- In a mounted Worker studio or reference, agents can read `/llms.txt`, `/reference.md`, `/schema.sql`, or connect directly to `/mcp` (strictly read-only).
- Add custom Markdown [AI skills](/docs/skills) so the assistant always knows your D1 conventions and business rules.

## Get started

- [Stroke for Cloudflare D1](/databases/cloudflare-d1) — full D1 feature list and FAQ
- [Download Stroke](/download) — free and open source for macOS, Windows, and Linux
- [Studio SDK docs for Cloudflare](/docs/sdk/cloudflare) — D1, Durable Objects, and Hyperdrive
