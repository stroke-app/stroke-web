Tested with Hono 4 on Node.js. The same line works on Bun, Deno and Cloudflare Workers.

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
import pg from 'pg'
import { createStudio } from 'stroke-studio'

export const studio = createStudio({
  db: new pg.Pool({ connectionString: process.env.DATABASE_URL!, max: 3 }),
  password: process.env.STUDIO_PASSWORD,
  // People can look and run SELECT. This lets them edit too:
  // write: true,
})
```

```ts file="src/server.ts"
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { studio as mount } from 'stroke-studio/hono'
import { studio } from './studio.js'

const app = new Hono()

app.all('/studio/*', mount(studio))

serve({ fetch: app.fetch, port: 3000 })
```

The studio starts read-only. Set `write: true` to allow edits.

## In one file

`studio()` takes the options too. Without any it reads `DATABASE_URL` and `STUDIO_PASSWORD`:

```ts file="src/server.ts"
import { studio } from 'stroke-studio/hono'

app.all('/studio/*', studio())
```

## Use your own sign-in

The second argument of `auth` is Hono's context, so whatever your middleware set is there:

```ts file="src/studio.ts"
export const studio = createStudio({
  db: pool,
  auth: (request, c) => {
    const user = c.get('user')
    return user?.role === 'admin' && { user: user.email, write: true }
  },
})
```

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## Good to know

- On Workers, `db` can be a function of the context: `db: (c) => c.env.DB`.
