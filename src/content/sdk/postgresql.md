Pass the pool your app has.

```ts tab="pg"
import pg from "pg";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3 }),
  password: process.env.STUDIO_PASSWORD,
});
```

```ts tab="postgres"
import postgres from "postgres";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: postgres(process.env.DATABASE_URL!, { max: 3 }),
  password: process.env.STUDIO_PASSWORD,
});
```

```ts tab="Bun"
import { SQL } from "bun";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new SQL(process.env.DATABASE_URL!),
  password: process.env.STUDIO_PASSWORD,
});
```

```ts tab="PGlite"
import { PGlite } from "@electric-sql/pglite";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new PGlite("./data"),
  password: process.env.STUDIO_PASSWORD,
});
```

Pass a `Pool` from `pg` and not a `Client`. A `Client` is one connection, and the studio refuses it.

## What PostgreSQL enforces

- A read runs in a `READ ONLY` transaction. A function that writes fails too, whatever the statement looks like.
- A statement that nobody waits for stops in the database: after Stop, after closing the page, or after the `timeout` of 15 seconds.

For a second lock, give the studio a role of its own with only the rights it should have:

```sql
create role studio login password '...';
grant usage on schema public to studio;
grant select on all tables in schema public to studio;
```

## Descriptions

Comments in the database show up next to the tables and columns, and in the [database reference](/docs/sdk/reference):

```sql
comment on table orders is 'One for each checkout.';
comment on column orders.total is 'The sum of its items, with tax.';
```
