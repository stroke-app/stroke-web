---
title: Four ways to give an AI agent your database
description: A connection string, a database MCP server, a client with MCP built in, or an endpoint in your own app. What each one exposes, and which to pick.
date: 2026-12-24
topic: Agents
tags: AI, MCP, Security
---

There are four common ways to let Claude Code, Cursor or Codex query a database. They differ in who holds the password and in what stops a bad statement.

| Way                      | Who holds the password | What stops a write              |
| ------------------------ | ---------------------- | ------------------------------- |
| Connection string        | The agent              | Only the database role          |
| Database MCP server      | A config file          | The server's flag, and the role |
| Client with MCP built in | Your keychain          | The client, and the role        |
| Endpoint in your app     | Your backend           | Your sign-in, and the role      |

Whatever you pick, the database role is the last line. If an agent only needs to read, connect it as a user that can only read.

## 1. A connection string

You put `DATABASE_URL` in the environment and the agent runs `psql`. It takes no setup. The agent has your password, though, and it can run anything that user can. I'd keep this for a local database I can throw away.

## 2. A database MCP server

A small server for one kind of database, started by the agent. There are many, mostly for Postgres. Read how the read-only mode works before you trust it. A flag that checks whether the text starts with `SELECT` can be fooled. A read-only transaction can't be fooled the same way.

For the database of the project you are in, this is one command:

```sh
claude mcp add strokedb -- npx -y strokedb mcp
```

[strokedb](/studio) finds the address in your `.env`, works with PostgreSQL, MySQL, MariaDB and SQLite, and runs reads in a read-only transaction. It can also open a table in your browser, so the agent can show you rows and not only describe them.

## 3. A client with MCP built in

The agent talks to the database app you have open. The app holds the connection, so one setup covers every database in it, and you watch the queries go by.

[Stroke](/) does this for 28 databases, among them MongoDB, Redis and DynamoDB, which most SQL servers for MCP don't cover. You set a level for each connection. See [how to connect Claude](/blog/connect-claude-to-your-database).

## 4. An endpoint in your own app

When a whole team's agents need the staging database, no one should run a server on a laptop. Put the endpoint in the backend, behind the sign-in you have. With the [Studio SDK](/docs/sdk/agents) it comes with the studio, at `/studio/mcp`, and it never writes.

## Which one

- **A throwaway local database:** the connection string.
- **The database of the project you are in:** `strokedb mcp`.
- **Several databases, or production:** a client with levels, on read only.
- **A team:** an endpoint in your app.
