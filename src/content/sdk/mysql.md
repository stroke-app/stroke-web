MySQL and MariaDB both work, each with its own client or with the other's.

```ts tab="mysql2"
import mysql from "mysql2/promise";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: mysql.createPool({ uri: process.env.DATABASE_URL, connectionLimit: 3 }),
  password: process.env.STUDIO_PASSWORD,
});
```

```ts tab="mariadb"
import mariadb from "mariadb";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: mariadb.createPool(process.env.DATABASE_URL!),
  password: process.env.STUDIO_PASSWORD,
});
```

The older `mysql` package doesn't work. Its pool looks like the one from `mysql2` but has no `execute`.

## What the database enforces

- A read runs in a `READ ONLY` transaction, so the database refuses a write.
- A statement that nobody waits for stops in the database, the same as on PostgreSQL.

## A pool with multipleStatements

If the pool was made with `multipleStatements: true`, a read-only person can't run a statement with a semicolon in it, not even inside quotes. One statement could otherwise carry a second one out of the transaction. Give the studio a pool without that setting.

## Descriptions

The `comment` of a table or column shows up in the studio and in the [database reference](/docs/sdk/reference):

```sql
alter table orders comment = 'One for each checkout.';
```
