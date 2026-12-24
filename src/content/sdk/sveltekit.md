Tested with SvelteKit 3. The files below are for version 3.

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

```ts file="src/lib/server/studio.ts"
import { DATABASE_URL, STUDIO_PASSWORD } from "$app/env/private";
import pg from "pg";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new pg.Pool({ connectionString: DATABASE_URL!, max: 3 }),
  password: STUDIO_PASSWORD,
  // People can look and run SELECT. This lets them edit too:
  // write: true,
});
```

```ts file="src/routes/studio/[...path]/+server.ts"
import { toSvelteKitHandler } from "stroke-studio/svelte-kit";
import { studio } from "../../../lib/server/studio";

export const { GET, POST } = toSvelteKitHandler(studio);
```

```ts file="src/env.ts"
import { defineEnvVars } from "@sveltejs/kit/env";

export const variables = defineEnvVars({
  DATABASE_URL: {},
  STUDIO_PASSWORD: {},
});
```

The studio starts read-only. Set `write: true` to allow edits.

## Use your own sign-in

The second argument of `auth` is the request event, so the session your hooks put on `locals` is there:

```ts file="src/lib/server/studio.ts"
export const studio = createStudio({
  db: pool,
  auth: (request, event) => {
    const user = event.locals.user;
    return user?.role === "admin" && { user: user.email, write: true };
  },
});
```

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## Good to know

- SvelteKit 3 reads only the variables listed in `src/env.ts`, and wants each of them set in a build too. If the file exists, `init` leaves it alone and prints the lines to add.
- On SvelteKit 2 there is no `src/env.ts`. Read the variables from `$env/dynamic/private`: `import { env } from '$env/dynamic/private'`, then `env.DATABASE_URL`. The command writes that version when it finds SvelteKit 2.
