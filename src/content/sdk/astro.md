Tested with Astro 7. The route runs on the server, so the project needs an adapter such as `@astrojs/node`.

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
import { getSecret } from "astro:env/server";
import pg from "pg";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new pg.Pool({ connectionString: getSecret("DATABASE_URL")!, max: 3 }),
  password: getSecret("STUDIO_PASSWORD"),
  // People can look and run SELECT. This lets them edit too:
  // write: true,
});
```

```ts file="src/pages/studio/[...path].ts"
import { toAstroHandler } from "stroke-studio/astro";
import { studio } from "../../lib/studio";

export const prerender = false;
export const { GET, POST } = toAstroHandler(studio);
```

The studio starts read-only. Set `write: true` to allow edits.

## Use your own sign-in

The second argument of `auth` is Astro's API context, so the session your middleware put on `locals` is there:

```ts file="src/lib/studio.ts"
export const studio = createStudio({
  db: pool,
  auth: (request, context) => {
    const user = context.locals.user;
    return user?.role === "admin" && { user: user.email, write: true };
  },
});
```

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## Good to know

- Keep `prerender = false`. Without it Astro tries to write the route to a file during the build.
- Variables come from `astro:env/server`, because Vite doesn't put `.env` on `process.env`.
