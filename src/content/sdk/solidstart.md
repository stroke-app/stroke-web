Tested with SolidStart 2.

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

```ts file="src/routes/studio/[...path].ts"
import { toSolidStartHandler } from "stroke-studio/solid-start";
import { studio } from "../../lib/studio";

export const { GET, POST } = toSolidStartHandler(studio);
```

```ts file="src/routes/studio/index.ts"
// The route next to this one doesn't answer /studio itself.
export { GET, POST } from "./[...path]";
```

The studio starts read-only. Set `write: true` to allow edits.

## Use your own sign-in

The second argument of `auth` is the API event, so the session your middleware put on `locals` is there:

```ts file="src/lib/studio.ts"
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

- Both route files are needed. The catch-all route doesn't answer `/studio` itself.
- The build works without the password. The server needs it when it starts.
