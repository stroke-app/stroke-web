`studio.api` has the studio's calls as functions, with their types.

```ts
const { tables } = await studio.api.schema();

const { columns, rows } = await studio.api.rows({
  schema: "public",
  table: "orders",
  filters: [{ column: "status", op: "eq", value: "paid" }],
  sort: [{ column: "created_at", dir: "desc" }],
  limit: 20,
});
```

They skip HTTP and `auth`. Check who is asking before you call one for somebody.

## Calls

| Call                                   | What it does                                                  |
| -------------------------------------- | ------------------------------------------------------------- |
| `info()`                               | The engine, the version, the name and what is allowed         |
| `schema()`                             | Every table and view, with columns, foreign keys and comments |
| `indexes()`                            | Indexes by table                                              |
| `structure({ schema, table })`         | Columns, indexes and foreign keys of one table                |
| `rows({ schema, table, limit, ... })`  | Rows, with `filters`, `search`, `where`, `sort` and `offset`  |
| `count({ schema, table, exact })`      | How many rows there are or how many match                     |
| `cell({ schema, table, key, column })` | One value whole, when `rows` cut it                           |
| `save({ changes, dry })`               | Inserts, updates and deletes in one transaction               |
| `query({ sql, max })`                  | SQL, as in the console                                        |

Dates, decimals and big integers come as text, so nothing is rounded. `rows` is a list of lists, in the order of `columns`.

## Filters

`op` is one of `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `contains`, `notContains`, `startsWith`, `endsWith`, `in`, `null` and `notNull`. `in` takes a list of up to 1,000 values. `null` and `notNull` take none. All filters have to match.

## Changes

```ts
await studio.api.save(
  {
    changes: [
      { op: "update", schema: "public", table: "orders", key: { id: 7 }, set: { status: "sent" } },
      {
        op: "insert",
        schema: "public",
        table: "notes",
        values: { order_id: 7, text: "Sent today" },
      },
      { op: "delete", schema: "public", table: "carts", key: { id: 31 } },
    ],
  },
  { write: true, user: "shipping job" },
);
```

`key` has the primary key of the row. A save takes up to 5,000 changes. With `dry: true` it returns the SQL it would run and saves nothing.

## Whom it is for

The second argument of every call says whom it is for:

|           |                                                                             |
| --------- | --------------------------------------------------------------------------- |
| `write`   | Whether this call may write. What `write` says for the studio when left out |
| `user`    | The name that `onQuery` and plugins get                                     |
| `signal`  | An `AbortSignal` that stops a read or a statement                           |
| `context` | What `db` gets, when it is a function                                       |

```ts
await studio.api.query(
  { sql: "select count(*) from orders" },
  { user: "nightly report", signal: AbortSignal.timeout(5_000) },
);
```

## Errors

A call throws when it fails. Something the studio refuses is a `StudioError` with a `status`. An error from the database comes as its driver threw it, often with a `code`.

```ts
import { StudioError } from "stroke-studio";

try {
  await studio.api.query({ sql });
} catch (error) {
  if (error instanceof StudioError) console.log(error.status, error.message);
  else throw error;
}
```
