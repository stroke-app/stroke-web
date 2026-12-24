---
title: What an agentic database client is
description: A database client that both you and your AI agents work in, on the same connection, with rules the agent can't talk its way past. What to look for, and how Stroke does it.
date: 2026-12-24
topic: Agents
tags: AI, MCP, Database client
---

An agentic database client is a database app that an AI agent can use as well as you can. The agent reads the schema, writes queries, runs them and reads the results, on the connection you already have open. You see each step, and the client decides what the agent may run.

That last part is what separates it from a chat box that writes SQL. A chat box hands you text to paste. An agent in the client does the work, so the client needs rules.

## What it needs

**The real schema.** An agent that can list tables and read their columns writes queries that run. One that can't will guess names.

**An access level the client enforces.** "Please only read" in a prompt is a request. A check on every statement before it reaches the database is a rule. Look for a read-only level, and ask where it is enforced.

**Your credentials kept out of it.** The agent needs the answers. It has no use for the password.

**A record.** You should be able to read back every query the agent ran.

**The agent you already use.** If you work in Claude Code, Cursor or Codex, the client should let that agent in through MCP, the Model Context Protocol. You shouldn't have to move to a new chat.

## How Stroke does it

[Stroke](/) is a free, open source database client for macOS, Windows and Linux. It has two ways in for agents:

- **The AI chat in the app.** It reads the schema first, lists each step it takes, and asks before anything destructive. It writes in the language of the database: SQL for Postgres, a pipeline for MongoDB.
- **An MCP server.** Claude Code, Cursor, Codex and any other MCP client connect to it. It listens on `127.0.0.1` and needs a token.

Both pass the same check. Each connection has a level, and a statement above it is refused whatever the model sends:

| Level          | What the agent may run           |
| -------------- | -------------------------------- |
| Read only      | Queries that read                |
| Read and write | Inserts, updates and deletes too |
| Modify schema  | CREATE, ALTER and DROP too       |
| Full access    | Everything                       |

Passwords stay in the keychain of your system. The agent never sees them.

## Set it up

Open Stroke, connect to a database, turn on **MCP** in the status bar, and copy the command for your agent. For Claude Code it looks like this:

```sh
claude mcp add --transport http stroke http://127.0.0.1:4319/mcp --header "Authorization: Bearer <token>"
```

[Connect Claude to your database](/blog/connect-claude-to-your-database) has the steps for the other clients.

## When there is no desktop

An agent on a cloud machine or in a dev container can't reach an app on your laptop. There, `npx strokedb mcp` gives it the same kind of access to the project's database, read-only unless you say otherwise. When it wants to show you a table, it sends a link that opens in your browser.

And if the database belongs to your own backend, the [Studio SDK](/sdk) puts a studio and an MCP server on a route of your app, behind your sign-in.

## What it won't do for you

An agent can still write a slow query, or a correct query to the wrong question. Start on read only for production, and give it a copy when you want it to change things.
