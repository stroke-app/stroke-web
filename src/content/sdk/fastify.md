The studio is a Fastify plugin.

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
import Fastify from 'fastify'
import { studio as mount } from 'stroke-studio/fastify'
import { studio } from './studio.js'

const app = Fastify()

app.register(mount(studio), { prefix: '/studio' })

app.listen({ port: 3000 })
```

The studio starts read-only. Set `write: true` to allow edits.

## In one file

`studio()` takes the options too. Without any it reads `DATABASE_URL` and `STUDIO_PASSWORD`:

```ts file="src/server.ts"
import { studio } from 'stroke-studio/fastify'

app.register(studio(), { prefix: '/studio' })
```

## Use your own sign-in

The second argument of `auth` is Fastify's request, with what your plugins put on it:

```ts file="src/studio.ts"
export const studio = createStudio({
  db: pool,
  auth: (request, req) => {
    const user = req.session?.user
    return user?.role === 'admin' && { user: user.email, write: true }
  },
})
```

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## Good to know

- The prefix is where the studio lives. Leave it out and the studio takes every path that has no route.
- Node.js doesn't read `.env` by itself. Start with `node --env-file=.env`, or use what your app already does.
