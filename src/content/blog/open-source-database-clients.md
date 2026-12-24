---
title: Open source database clients, and what each one is for
description: Stroke, DBeaver, Beekeeper Studio, DbGate, pgAdmin, HeidiSQL and phpMyAdmin by license, platform and the databases they open. All free.
date: 2026-12-24
topic: Choosing a client
tags: Comparison, Open source, Database client
---

These seven are free, and you can read their source. I make the first one, so weigh my view of it with that in mind. The facts come from each project's own page.

| Client                     | License            | Built on                  | Opens                                                   |
| -------------------------- | ------------------ | ------------------------- | ------------------------------------------------------- |
| Stroke                     | Apache-2.0         | Rust, system webview      | 28 databases, SQL and NoSQL                             |
| DBeaver Community          | Apache-2.0         | Java                      | Relational databases with a JDBC driver                 |
| Beekeeper Studio Community | GPL-3.0            | Electron                  | SQL databases and Redis                                 |
| DbGate                     | GPL-3.0            | Electron, or a web server | SQL and NoSQL, some in Premium only                     |
| pgAdmin 4                  | PostgreSQL License | Python web app            | PostgreSQL                                              |
| HeidiSQL                   | GPL                | Free Pascal               | MySQL, MariaDB, PostgreSQL, SQL Server, SQLite and more |
| phpMyAdmin                 | GPL                | PHP                       | MySQL and MariaDB                                       |

## Pick by what you do

- **Only Postgres, and you administer the server:** pgAdmin. It covers more of the server than any general client.
- **An unusual relational database:** DBeaver. If there is a JDBC driver, it will likely open.
- **MySQL on a shared host:** phpMyAdmin. It is probably installed there.
- **A light client for MySQL on Windows:** HeidiSQL.
- **A client your team opens in the browser from one server:** DbGate, which runs as a web app too.
- **SQL and NoSQL in one app, with your AI agent let in:** Stroke. It opens Postgres, MongoDB, Redis and DynamoDB side by side, and has an [MCP server](/docs/mcp) with an access level for each connection.

## Check what is free

Several projects have a free edition and a paid one, and the line between them moves. DBeaver keeps most NoSQL drivers for PRO. DbGate keeps DynamoDB, Firestore and a few more for Premium. In Stroke there is no paid edition: every feature is in the one app, and [sponsors](/sponsors) pay for the work.

## Free, but not open source by the usual definition

MongoDB Compass and Redis Insight publish their source under the SSPL. The Open Source Initiative doesn't count that as open source. If your company cares, know that before you roll them out.

## Try one on your own data

Lists only go so far. Install two, connect both to the database you use most, and do an hour of normal work in each. [The full comparison](/compare) has the paid clients next to these.
