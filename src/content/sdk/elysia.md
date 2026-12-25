Tested with Elysia 1.4. Elysia mounts any handler that takes a web `Request`.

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

```ts file="src/index.ts"
import { Elysia } from 'elysia'
import { studio } from './studio.js'

new Elysia()
  .mount('/studio', studio.handler)
  .listen(3000)
```

The studio starts read-only. Set `write: true` to allow edits.

## Use your own sign-in

`mount` passes the request and no Elysia context, so read the session from the request:

```ts file="src/studio.ts"
export const studio = createStudio({
  db: pool,
  auth: async (request) => {
    const session = await auth.api.getSession({ headers: request.headers })
    return session?.user.role === 'admin' && { user: session.user.email, write: true }
  },
})
```

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## Good to know

- Bun reads `.env` by itself, so the variables need no setup.
