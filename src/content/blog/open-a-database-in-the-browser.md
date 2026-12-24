---
title: Open any project's database in the browser with one command
description: npx strokedb finds the database of the project you are in and opens it as a web studio. What it does, every flag worth knowing, and how it stays private.
date: 2026-12-24
topic: Web studio and SDK
tags: CLI, Guides, SQLite
---

```sh
npx strokedb
```

Run that in a project and its database opens in your browser: tables you can search, filter and edit, a SQL console and a diagram. Nothing is installed and there is no config. It works with PostgreSQL, MySQL, MariaDB and SQLite.

If you have the Stroke app, it opens there, with the connection filled in. Add `--web` to stay in the browser.

## How it finds the database

It looks in this order and takes the first it finds:

1. What you pass: `npx strokedb postgres://localhost/app` or `npx strokedb ./dev.db`.
2. `DATABASE_URL`, `POSTGRES_URL`, `MYSQL_URL` and the like in the environment.
3. The same names in `.env` and `.env.local`.
4. A `.db` or `.sqlite` file in the folder, or in `prisma/`, `data/` or `db/`.

So it works in a Prisma or Drizzle project without knowing about either.

## Flags worth knowing

| Flag            | What it does                                        |
| --------------- | --------------------------------------------------- |
| `--web`         | Use the browser even if the app is installed        |
| `--table users` | Open on that table                                  |
| `--share`       | Also print a link that opens on any device          |
| `--write`       | Let the shared link edit. It is read-only otherwise |
| `--no-open`     | Print the link and open nothing                     |

## Where the data goes

A web page can't speak to Postgres. So the command runs a small bridge on `127.0.0.1`, and the page sends its queries there. They go from your browser to your own computer and never through stroke.click. The page needs a random token that only the link has. Ctrl+C ends it.

Safari blocks secure pages from reaching `127.0.0.1`. Use Chrome, Edge or Firefox.

## Sharing it

With `--share` the link works on another device, through a relay that passes on encrypted bytes it can't read. [How that works](/blog/how-shared-studios-work) has the whole story, with figures.

## Next to Prisma Studio and Drizzle Studio

Both are good if the project already uses that ORM. Prisma Studio wants a Prisma schema and Drizzle Studio a Drizzle config. `strokedb` wants a database. Use it for the projects that have neither, or when you'd rather not care.
