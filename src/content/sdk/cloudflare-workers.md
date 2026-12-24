The studio runs in a Worker with D1, a Durable Object, Hyperdrive or a database that speaks HTTP.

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

This is what `init` writes for a project with a D1 database called `DB`. The password goes to `.dev.vars`.

```ts file="src/studio.ts"
import { env } from "cloudflare:workers";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: env.DB,
  password: env.STUDIO_PASSWORD,
  // People can look and run SELECT. This lets them edit too:
  // write: true,
});
```

```ts file="src/index.ts"
import { studio } from "./studio.js";

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith("/studio")) return studio.handler(request, env);
    return new Response("Hello");
  },
} satisfies ExportedHandler<Env>;
```

The studio starts read-only. Set `write: true` to allow edits.

## Use your own sign-in

The second argument of `auth` is the Worker's `env`. For a studio behind Cloudflare Access, or a session of your own, read the request.

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## A Worker that is only a studio

A studio has a `fetch`, so it can be the default export. `db` and `auth` get `env`:

```ts file="src/index.ts"
import { createStudio } from "stroke-studio";

export default createStudio({
  db: (env) => env.DB,
  auth: (request, env) => request.headers.get("authorization") === `Bearer ${env.STUDIO_TOKEN}`,
});
```

## Good to know

- Set the password for the deployed Worker with `npx wrangler secret put STUDIO_PASSWORD`. `.dev.vars` is only for `wrangler dev`.
- Pass a binding or a client, and not a connection string. Wrangler bundles the code, and a client that is imported by name while the Worker runs isn't in the bundle.
- See [Cloudflare databases](/docs/sdk/cloudflare) for D1, Durable Objects and Hyperdrive.
