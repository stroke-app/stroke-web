Tested with TanStack Start on React. On Solid, import `createFileRoute` from `@tanstack/solid-router`.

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

The command writes the files below and a password. Files that exist already are left alone. Start the app and open `/studio`.

## The files

This is what `init` writes for a project with `pg`. The password goes to `.env`.

```ts file="src/lib/studio.ts"
import pg from "pg";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new pg.Pool({ connectionString: process.env.DATABASE_URL!, max: 3 }),
  password: process.env.STUDIO_PASSWORD,
  // People can look and run SELECT. This lets them edit too:
  // write: true,
});
```

```ts file="src/routes/studio/$.ts"
import { createFileRoute } from "@tanstack/react-router";
import { toTanStackStartHandler } from "stroke-studio/tanstack-start";
import { studio } from "../../lib/studio";

export const Route = createFileRoute("/studio/$")({
  server: { handlers: toTanStackStartHandler(studio) },
});
```

The studio starts read-only. Set `write: true` to allow edits.

## Use your own sign-in

The second argument of `auth` is what the server handler got, with `context` from your middleware. Reading the session from the request works too:

```ts file="src/lib/studio.ts"
export const studio = createStudio({
  db: pool,
  auth: async (request) => {
    const session = await auth.api.getSession({ headers: request.headers });
    return session?.user.role === "admin" && { user: session.user.email, write: true };
  },
});
```

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## Good to know

- A flat file name works too: `src/routes/studio.$.ts` is the same route.
- The build works without the password. The server needs it when it starts.
