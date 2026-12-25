For the App Router, tested with Next.js 16.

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

The command writes the file below and a password. A file that exists already is left alone. Start the app and open `/studio`.

## The file

This is what `init` writes for a project with `pg`. The password goes to `.env.local`.

```ts file="app/studio/[[...path]]/route.ts"
import pg from 'pg'
import { studio } from 'stroke-studio/next-js'

export const { GET, POST } = studio({
  db: new pg.Pool({ connectionString: process.env.DATABASE_URL!, max: 3 }),
  password: process.env.STUDIO_PASSWORD,
  // People can look and run SELECT. This lets them edit too:
  // write: true,
})
```

The studio starts read-only. Set `write: true` to allow edits.

`db` and `password` can go. Without them the studio reads `DATABASE_URL` and `STUDIO_PASSWORD` itself, and the file is two lines:

```ts file="app/studio/[[...path]]/route.ts"
import { studio } from 'stroke-studio/next-js'

export const { GET, POST } = studio()
```

## Use your own sign-in

The first argument of `auth` is the web `Request` and the second is the route context. Next.js puts no session on either, so read it from the request:

```ts file="app/studio/[[...path]]/route.ts"
export const { GET, POST } = studio({
  db: pool,
  auth: async (request) => {
    const session = await auth.api.getSession({ headers: request.headers })
    return session?.user.role === 'admin' && { user: session.user.email, write: true }
  },
})
```

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## Good to know

- Keep the double brackets in `[[...path]]`. With single brackets, `/studio` itself is a 404.
- `next build` works without `STUDIO_PASSWORD`. The server needs it when it starts.
- On Vercel, pass a client and not a connection string. The bundler has to see the import of the client.
