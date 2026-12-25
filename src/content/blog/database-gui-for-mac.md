---
title: A database viewer and GUI for Mac that feels like a Mac app
description: What to look for in a native macOS database viewer and client in 2026, and how to browse, edit and query PostgreSQL, Cloudflare D1, MySQL, SQLite, MongoDB and Redis on Apple Silicon without Java or Electron.
date: 2026-11-14
updated: 2026-12-25
topic: Choosing a client
tags: macOS, Database viewer, Database client, GUI
---

Most database viewers on a Mac fall into two groups: Java and Electron apps that run everywhere, and native apps built to feel fast on macOS. Both work. The difference shows up after a few hours: how fast a million-row table opens, whether keyboard shortcuts match the rest of macOS, and how warm your laptop gets.

## What makes a good Mac database viewer

- **It opens fast on Apple Silicon and Intel.** You open a database viewer dozens of times a day. Waiting on a JVM or a heavy Electron startup adds up.
- **Keyboard first.** `⌘K` to jump to any table or command, `⌘T` for a query tab, `⌘W` to close it, and a leader key (`⌘;` then one letter) for every tool.
- **It respects macOS.** Passwords, API keys, and cloud provider tokens belong in the **macOS Keychain**, not in a plain file. Light and dark mode follow the system.
- **It stays light on memory.** Streaming rows to disk means a hundred-thousand-row table does not need a gigabyte of RAM.
- **One app for every database you touch.** PostgreSQL, Cloudflare D1, MySQL, MariaDB, SQLite, SQL Server, Oracle, MongoDB, Redis, ClickHouse, DuckDB, and Turso in the same window.

## Stroke on macOS

Stroke is a **free and open-source** (Apache-2.0) native database viewer and client with a Rust core and macOS's system WebKit webview. It starts fast, keeps memory flat, stores every secret in the macOS Keychain, and ships with zero telemetry and no account required.

- **Browse & edit safely:** stage cell edits, inserts, and deletes, preview the generated SQL, and apply everything in one transaction—or toggle read-only mode on production.
- **Local servers & discovery:** finds databases already running via Homebrew, Postgres.app, or Docker, and lets you start local PostgreSQL, MySQL, MariaDB, Redis, or MongoDB servers (or 18 Docker images) straight from `⌘K`.
- **Cloud providers in one click:** sign in to Cloudflare D1, Neon, Supabase, PlanetScale, Turso, Railway, or Prisma Postgres without copying connection strings.
- **AI skills & local MCP:** ask the in-app assistant about your schema using built-in or custom Markdown [AI skills](/docs/skills), or connect Claude Code, Codex, and Cursor safely over [MCP](/docs/mcp).

It connects to these databases:

{{engines}}

## Install on Mac

Download the Apple Silicon (arm64) or Intel `.dmg` from [Download Stroke for Mac](/download/macos), or install with Homebrew:

```sh
brew install --cask stroke-app/tap/stroke
```

Direct `.dmg` builds are not code-signed yet, so on first launch right-click Stroke and choose **Open** (or run `xattr -cr /Applications/Stroke.app`). Installing with Homebrew skips the prompt and updates in place.

## How it compares on macOS

[The best database clients in 2026](/blog/best-database-client-2026) compares Stroke side by side with TablePlus, Postico, DBeaver, DataGrip, Beekeeper Studio, and more.

{{compare}}
