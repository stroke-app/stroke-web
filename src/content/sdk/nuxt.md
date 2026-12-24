Tested with Nuxt 4. Nuxt takes the handler as it is, so there is nothing to import in the route.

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

```ts file="server/utils/studio.ts"
import pg from "pg";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new pg.Pool({ connectionString: process.env.DATABASE_URL!, max: 3 }),
  password: process.env.STUDIO_PASSWORD,
  // People can look and run SELECT. This lets them edit too:
  // write: true,
});
```

```ts file="server/routes/studio/[...path].ts"
export default defineEventHandler((event) => studio.handler(toWebRequest(event), event));
```

```ts file="server/routes/studio/index.ts"
// The route next to this one doesn't answer /studio itself.
export { default } from "./[...path]";
```

The studio starts read-only. Set `write: true` to allow edits.

## Use your own sign-in

The second argument of `auth` is the H3 event, with whatever your server middleware put on `event.context`:

```ts file="server/utils/studio.ts"
export const studio = createStudio({
  db: pool,
  auth: (request, event) => {
    const user = event.context.user;
    return user?.role === "admin" && { user: user.email, write: true };
  },
});
```

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## Good to know

- Both route files are needed. Nuxt's catch-all route doesn't answer `/studio` itself.
- Nuxt imports everything in `server/utils` by itself, so the route can use `studio` directly.
- `nuxt build` works without the password. The server needs it when it starts.
