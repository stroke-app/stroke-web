Pass the database Drizzle gave you.

```ts file="studio.ts"
import { drizzle } from "drizzle-orm/node-postgres";
import { createStudio } from "stroke-studio";

const db = drizzle(process.env.DATABASE_URL!);

export const studio = createStudio({
  db,
  password: process.env.STUDIO_PASSWORD,
});
```

It works with every Drizzle driver whose client is one the [studio knows](/docs/sdk/databases), such as `node-postgres`, `postgres-js`, `neon-http`, `mysql2`, `better-sqlite3`, `libsql` and `d1`.

## What the studio does with it

It takes the client out of `db.$client` and talks to that. Values come as the database has them, so a decimal keeps its digits and a timestamp its microseconds.

The studio reads the tables from the database and not from your Drizzle schema. A table that isn't in the schema shows up too, and a migration you haven't run doesn't.

## Code for Drizzle

The Reference page in the studio writes Drizzle code for each table: read, insert, update and delete. It uses the names `drizzle-kit pull` gives to tables. If you renamed them, change them there too.
