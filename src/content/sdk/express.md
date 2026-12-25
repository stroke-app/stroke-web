Tested with Express 5.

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
import express from 'express'
import { studio as mount } from 'stroke-studio/express'
import { studio } from './studio.js'

const app = express()

app.use('/studio', mount(studio))

app.listen(3000)
```

The studio starts read-only. Set `write: true` to allow edits.

## In one file

`studio()` takes the options too. Without any it reads `DATABASE_URL` and `STUDIO_PASSWORD`:

```ts file="src/server.ts"
import { studio } from 'stroke-studio/express'

app.use('/studio', studio())
```

## Use your own sign-in

The second argument of `auth` is Express's request. Mount the studio after your session middleware and the session is on it:

```ts file="src/studio.ts"
export const studio = createStudio({
  db: pool,
  auth: (request, req) => {
    const user = req.session?.user
    if (!user) return Response.redirect(new URL('/login', request.url))
    return { user: user.email, write: user.role === 'admin' }
  },
})
```

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## Good to know

- `express.json()` can run before or after the studio. Both work.
- Node.js doesn't read `.env` by itself. Start with `node --env-file=.env`, or use what your app already does.
- An error thrown in `auth` goes to Express's error handler.
