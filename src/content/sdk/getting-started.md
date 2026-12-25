Stroke Studio is a database studio on a route of your own backend. Open `/studio` in your app to browse and edit rows, run SQL and see how the tables connect, behind the sign-in you already have.

It runs on Node.js 20.19 and later, Bun, Deno and Cloudflare Workers, with PostgreSQL, MySQL, MariaDB and SQLite. It has no dependencies, and it sends nothing anywhere.

To look around first, open [demo.stroke.click](https://demo.stroke.click). It is a read-only studio over a made-up shop.

## Add it to your app

Run this in the folder of your backend:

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

`init` finds your framework and your database client, then:

1. Writes the studio, with your client in it.
2. Puts it on a route, in frameworks that route by files. In the others it prints the line to add.
3. Puts a generated password in your env file, if git ignores that file.

It changes no code you wrote. To see what it would do first, run it with `--dry`.

## Open it

Start your app, go to `/studio`, and sign in with the password from `STUDIO_PASSWORD` in your env file.

The studio starts read-only. `write: true` lets people edit.

## Add it by hand

It is one route. In Next.js that is one file:

```ts file="app/studio/[[...path]]/route.ts"
import { studio } from 'stroke-studio/next-js'

export const { GET, POST } = studio()
```

It reads the address of the database from `DATABASE_URL` and the password from `STUDIO_PASSWORD`. To decide more, pass [options](/docs/sdk/options):

```ts file="app/studio/[[...path]]/route.ts"
export const { GET, POST } = studio({
  db: pool,
  auth: (request) => isAdmin(request),
  write: true,
})
```

Every framework has an entry with the same `studio` in it: `stroke-studio/hono`, `stroke-studio/express`, `stroke-studio/svelte-kit` and [so on](/docs/sdk/next-js). For any other server, `createStudio` from `stroke-studio` takes the same options and gives back a `handler` from a web `Request` to a `Response`.

There is no build step and there are no assets to copy.

## Where to go next

- **Your framework.** [Next.js](/docs/sdk/next-js), [SvelteKit](/docs/sdk/sveltekit), [Nuxt](/docs/sdk/nuxt), [Hono](/docs/sdk/hono), [Express](/docs/sdk/express) and [the others](/docs/sdk/other-servers), with every file to write.
- **Your database.** [What to pass as `db`](/docs/sdk/databases) for each driver, host and ORM.
- **Your own code.** [Read and write tables](/docs/sdk/api) with the same studio.
- **Who gets in.** [Sign-in](/docs/sdk/sign-in) with a password, a list of people or your own session.
- **Before you deploy.** [Production](/docs/sdk/production) has what to check.
