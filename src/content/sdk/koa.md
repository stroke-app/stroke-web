Koa writes an answer of its own unless told not to. `ctx.respond = false` leaves it to the studio.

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

```ts file="src/server.ts"
import Router from "@koa/router";
import Koa from "koa";
import { toNodeHandler } from "stroke-studio/node";
import { studio } from "./studio.js";

const app = new Koa();
const router = new Router();
const handle = toNodeHandler(studio);

router.all(["/studio", "/studio/{*path}"], async (ctx) => {
  ctx.respond = false;
  await handle(ctx.req, ctx.res);
});

app.use(router.routes());
app.listen(3000);
```

The studio starts read-only. Set `write: true` to allow edits.

## Use your own sign-in

The second argument of `auth` is the Node.js request, and not Koa's `ctx`. Read the session from the request's headers, or put what `auth` needs on `ctx.req` before calling `handle`.

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## Good to know

- Both paths in the list are needed: the pattern doesn't match `/studio`.
- An older `@koa/router` may refuse `{*path}`. There, write `/studio/(.*)`.
