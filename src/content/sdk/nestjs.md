The studio goes in `main.ts`, next to your other middleware.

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
import pg from "pg";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new pg.Pool({ connectionString: process.env.DATABASE_URL!, max: 3 }),
  password: process.env.STUDIO_PASSWORD,
  // People can look and run SELECT. This lets them edit too:
  // write: true,
});
```

```ts file="src/main.ts"
import { NestFactory } from "@nestjs/core";
import { toNodeHandler } from "stroke-studio/node";
import { AppModule } from "./app.module.js";
import { studio } from "./studio.js";

const app = await NestFactory.create(AppModule);

app.use("/studio", toNodeHandler(studio));

await app.listen(3000);
```

The studio starts read-only. Set `write: true` to allow edits.

## Use your own sign-in

The second argument of `auth` is the platform's request, so a session from Express middleware is on it. Guards don't run here, because the studio is middleware and not a controller. Do the check in `auth`:

```ts file="src/studio.ts"
export const studio = createStudio({
  db: pool,
  auth: (request, req) => {
    const user = req.session?.user;
    return user?.role === "admin" && { user: user.email, write: true };
  },
});
```

[Sign-in](/docs/sdk/sign-in) has every way to decide who gets in.

## Nest on Fastify

Register the plugin in place of `app.use`:

```ts file="src/main.ts"
import { toFastifyPlugin } from "stroke-studio/fastify";

await app.register(toFastifyPlugin(studio), { prefix: "/studio" });
```
