`db` is one of three things: a client your app already has, a connection string, or a function that gets the framework's context and returns either.

```ts
createStudio({ db: pool, password });
createStudio({ db: process.env.DATABASE_URL, password });
createStudio({ db: (env) => env.DB, password });
```

## Clients it knows

| Database                             | Clients                                                                                                    |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| [PostgreSQL](/docs/sdk/postgresql)   | `pg`, `postgres`, `@neondatabase/serverless`, PGlite, Bun's `SQL`                                          |
| [MySQL and MariaDB](/docs/sdk/mysql) | `mysql2`, `mariadb`, `@planetscale/database`                                                               |
| [SQLite](/docs/sdk/sqlite)           | `better-sqlite3`, `node:sqlite`, `bun:sqlite`, `@libsql/client`, Cloudflare D1, a Durable Object's storage |

It also takes a [Drizzle](/docs/sdk/drizzle) database, a [Prisma](/docs/sdk/prisma) client, and [TypeORM, Knex and Sequelize](/docs/sdk/other-orms).

SQL Server, Oracle and MongoDB don't work yet.

## Hosts

| Host                                          | What to pass                                                                    |
| --------------------------------------------- | ------------------------------------------------------------------------------- |
| [Neon](/docs/sdk/neon)                        | `neon(url)`, a `Pool` from `@neondatabase/serverless`, or the address with `pg` |
| [Supabase](/docs/sdk/supabase)                | A `pg` pool or the address, from Connect in the dashboard                       |
| [PlanetScale](/docs/sdk/planetscale)          | `new Client({ url })` from `@planetscale/database`, or a `mysql2` pool          |
| [Turso](/docs/sdk/turso)                      | `createClient({ url, authToken })` from `@libsql/client`                        |
| [Cloudflare](/docs/sdk/cloudflare)            | A D1 binding, a Durable Object's storage, or a `pg` pool through Hyperdrive     |
| Railway, Render, Amazon RDS, Google Cloud SQL | A `pg` or `mysql2` pool, or the address                                         |

## Pass a pool

The studio runs transactions. On a single connection they would mix with your app's own queries, so it refuses one and asks for a pool.

Your app's pool is fine to share. For limits of its own, give the studio a small pool: `max: 3` is what `init` writes.

## Connection strings

A connection string needs a client installed. The studio imports the first one it finds and opens at most 3 connections.

| The address starts with               | It uses                                                        |
| ------------------------------------- | -------------------------------------------------------------- |
| `postgres://`, `postgresql://`        | `pg`, then `postgres`                                          |
| `mysql://`, `mysql2://`, `mariadb://` | `mysql2`, then `mariadb`                                       |
| `libsql://`, `https://`, `wss://`     | `@libsql/client`                                               |
| `file:`, `sqlite:`, or a path         | `bun:sqlite` on Bun, then `better-sqlite3`, then `node:sqlite` |

On a platform that bundles your code, such as Vercel or Cloudflare, pass a client. The studio imports the client by name while it runs, and a bundler can't see that import.

`studio.close()` ends the connections the studio opened itself. It leaves yours alone.

## Clients without transactions

Over HTTP and in D1, each statement stands alone. Neon's `neon()`, PlanetScale's client, D1 and Durable Objects therefore refuse `BEGIN` in the SQL console. Edits in the grid are still saved together.
