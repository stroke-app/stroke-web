`createReference` makes pages that explain the database to the people who build on it. Each table has what it is for, its columns, links and indexes, and code to read and change it in SQL, Drizzle, Prisma, Kysely, Node.js or Python.

```ts file="reference.ts"
import { createReference } from "stroke-studio";

export const docs = createReference({
  db: process.env.DATABASE_URL,
  password: process.env.DOCS_PASSWORD,
  about: "The database behind the shop.\n\nTimes are in UTC.",
  notes: {
    orders: "One for each checkout.",
    "orders.total": "The sum of its items, with tax.",
  },
});
```

It mounts like the studio, with the same handlers. In Hono:

```ts
app.all("/docs/*", (c) => docs.handler(c.req.raw, c));
```

The studio has the same pages under Reference in its sidebar. Use `createReference` for people who should see how the database is made and not what is in it.

## What it shows

It can't write, whatever `auth` or `users` say. It shows no rows, and not how many there are.

With `data: true`, a Run button reads the first 10 rows of a table.

It takes the [options](/docs/sdk/options) of the studio, apart from `write`, `sql`, `maxRows` and `onQuery`.

## Where the descriptions come from

1. `notes`, by table or by `table.column`. Put the schema in front where two tables share a name: `billing.orders`.
2. The comments in the database: `comment on table` in PostgreSQL, `comment` in MySQL. SQLite has none.

`about` opens the reference. It takes Markdown.

## The code it writes

The code for Drizzle, Prisma and Kysely uses the names their own tools give to tables. If you renamed them, change them there too.
