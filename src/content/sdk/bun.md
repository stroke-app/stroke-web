For `Bun.serve` with no framework.

## Set it up

```sh tab="npm"
npm install stroke-studio
npx stroke-studio init
```

```sh tab="pnpm"
pnpm add stroke-studio
pnpm exec stroke-studio init
```

```sh tab="bun"
bun add stroke-studio
bunx stroke-studio init
```

The command writes `studio.ts` and a password, and prints the lines that mount the studio. It changes no code of yours, so add those lines yourself. Start the app and open `/studio`.

## The files

This is what `init` writes for a project with `pg`. The password goes to `.env`.

```ts file="src/studio.ts"
import pg from "pg";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new pg.Pool({ connectionString: process.env.DATABASE_URL!, max: 3 }),
  password: process.env.STUDIO_PASSWORD,
  // People can look and run SELECT. This lets them edit too:
  // write: true,
});
```

Then mount it:

```ts file="src/server.ts"
import { studio } from "./studio.js";

Bun.serve({
  routes: { "/studio": studio.handler, "/studio/*": studio.handler },
});
```

The studio starts read-only. Set `write: true` to allow edits.

## Use your own sign-in

Read the session from the request. The second argument of `auth` is Bun's server.

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## Good to know

- Both routes are needed: `/studio/*` doesn't match `/studio`.
- Bun reads `.env` by itself.
- Bun's own `SQL` client works as `db` for PostgreSQL, and `bun:sqlite` for SQLite. For MySQL, use `mysql2`.
