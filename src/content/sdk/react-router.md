For framework mode, tested with React Router 8. The studio is a resource route: a route with a loader and an action, and no component.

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

The command writes the files below and a password. It prints the line for `app/routes.ts`, because it changes no code of yours. Start the app and open `/studio`.

## The files

This is what `init` writes for a project with `pg`. The password goes to `.env`.

```ts file="app/studio.server.ts"
import pg from "pg";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new pg.Pool({ connectionString: process.env.DATABASE_URL!, max: 3 }),
  password: process.env.STUDIO_PASSWORD,
  // People can look and run SELECT. This lets them edit too:
  // write: true,
});
```

```ts file="app/routes/studio.$.ts"
import { toReactRouterHandler } from "stroke-studio/react-router";
import { studio } from "../studio.server";

const { loader, action } = toReactRouterHandler(studio);
export { loader, action };
```

Then add the route to `app/routes.ts`:

```ts file="app/routes.ts"
route('studio/*', 'routes/studio.$.ts'),
```

The studio starts read-only. Set `write: true` to allow edits.

## Use your own sign-in

The second argument of `auth` is what the loader or action got, with `context` on it. Reading the session from the request works too:

```ts file="app/studio.server.ts"
export const studio = createStudio({
  db: pool,
  auth: async (request) => {
    const session = await getSession(request.headers.get("cookie"));
    return session.get("role") === "admin" && { user: session.get("email"), write: true };
  },
});
```

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## Good to know

- Export `loader` and `action` on a line of their own. React Router's compiler refuses `export const { loader, action } = ...`.
- `.server` in the file name keeps the database client out of the browser's bundle.
- With `flatRoutes()` the file name is the route, and `app/routes.ts` needs no change.
