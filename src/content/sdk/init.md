`stroke-studio init` adds a studio to the app in the current folder.

```sh
npx stroke-studio init
```

## Options

| Option               | What it does                                                                      |
| -------------------- | --------------------------------------------------------------------------------- |
| `--path /studio`     | Where the studio goes in the app. Letters, digits, `-` and `_`, as in `/admin/db` |
| `--framework <name>` | Names the framework when the command picks the wrong one                          |
| `--dry`              | Shows what it would do, and writes nothing                                        |
| `--no-install`       | Prints the install command and doesn't run it                                     |
| `--cwd <folder>`     | The folder of the app, for a monorepo                                             |

`--framework` takes `next`, `svelte-kit`, `nuxt`, `astro`, `solid-start`, `tanstack-start`, `react-router`, `nest`, `hono`, `elysia`, `fastify`, `express`, `koa`, `workers` or `bun`.

## What it looks at

- **The framework** comes from the packages in `package.json`. With none it knows, it writes for `node:http`.
- **The database client** comes from there too. It knows `@neondatabase/serverless`, `@planetscale/database`, `@libsql/client`, `pg`, `postgres`, `mysql2`, `mariadb`, `better-sqlite3` and `@prisma/adapter-pg`. With none of them, it installs `pg`.
- **A D1 database** comes from `wrangler.toml`, `wrangler.jsonc` or `wrangler.json`.
- **The address** is the first of `DATABASE_URL`, `POSTGRES_URL`, `MYSQL_URL`, `TURSO_DATABASE_URL` and `DB_URL` that is in an env file. It reads the names of variables and keeps no values.
- **The package manager** comes from the lock file.

## What it writes

A file with the studio, the route, and `STUDIO_PASSWORD` at the end of the env file. A file that exists already is kept as it is.

If git would commit the env file, the command writes no password there and says so. Set `STUDIO_PASSWORD` yourself then, with at least 8 characters.

In Hono, Express, Fastify, NestJS, Koa, Elysia, Bun and Workers a route is a line of your code. The command prints that line and where it goes.

## In a monorepo

Run it in the folder of the app, or name the folder:

```sh
npx stroke-studio init --cwd apps/api --path /admin/db
```
