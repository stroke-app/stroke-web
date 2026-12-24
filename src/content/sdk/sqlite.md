Pass the open database.

```ts tab="better-sqlite3"
import Database from "better-sqlite3";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new Database("app.db"),
  password: process.env.STUDIO_PASSWORD,
});
```

```ts tab="node:sqlite"
import { DatabaseSync } from "node:sqlite";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new DatabaseSync("app.db"),
  password: process.env.STUDIO_PASSWORD,
});
```

```ts tab="bun:sqlite"
import { Database } from "bun:sqlite";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new Database("app.db"),
  password: process.env.STUDIO_PASSWORD,
});
```

```ts tab="A path"
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: "file:app.db",
  password: process.env.STUDIO_PASSWORD,
});
```

For Turso and libSQL see [Turso](/docs/sdk/turso). For D1 and Durable Objects see [Cloudflare](/docs/sdk/cloudflare).

## What SQLite enforces

A read runs with `query_only` on, so SQLite refuses a write.

These libraries run a statement on the same thread as your app. A slow query in the console holds up everything else in that process until it is done.

## Descriptions

SQLite keeps no comments on tables and columns. Write them in `notes`:

```ts
createStudio({
  db,
  password: process.env.STUDIO_PASSWORD,
  notes: {
    orders: "One for each checkout.",
    "orders.total": "The sum of its items, with tax.",
  },
});
```
