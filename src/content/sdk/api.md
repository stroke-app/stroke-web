The studio reads and writes tables for your own code too, with the types and checks it has for people.

```ts
import { studio } from './studio' // made with createStudio()

const orders = studio.table('orders')

await orders.find({ where: { status: 'paid' }, sort: '-created_at', limit: 20 })
await orders.get(42)
await orders.count({ where: { total: { gte: 100 } } })
await orders.create({ status: 'new', total: 12 })
await orders.update(42, { status: 'shipped' })
await orders.delete(42)
```

It skips HTTP and `auth`. Check who is asking before you call it for somebody.

## One table

| Function | What it gives back |
| --- | --- |
| `find({ where, search, sort, limit, offset })` | Rows as objects. 100 unless `limit` says otherwise, and 1,000 at most |
| `get(key)` | The row, or `null` |
| `count({ where, search })` | How many rows match |
| `create(values)` | How many it added. Takes a list too, saved in one transaction |
| `update(key, values)` | How many it changed. A row that is gone is an error |
| `delete(key)` | How many it deleted |

In `where`, a value has to match, a list means one of them and `null` is NULL. An object compares:

```ts
await orders.find({
  where: {
    status: ['paid', 'sent'],
    total: { gte: 100, lt: 500 },
    note: null,
    email: { endsWith: '@example.com' },
  },
})
```

- A key of several columns is an object: `items.get({ order_id: 1, line: 2 })`.
- Changing rows needs `write: true` on the studio, or as the last argument: `orders.delete(42, { write: true })`.
- `studio.table<Order>('orders')` gives the rows a type of your own.
- Where two schemas have a table of that name, say which: `studio.table('sales.orders')`.
- Dates, decimals and integers too big for a number come as text, so nothing is rounded.

## Every other call

`studio.api` has what the page itself uses:

```ts
const { tables } = await studio.api.schema()

const { columns, rows } = await studio.api.rows({
  schema: 'public',
  table: 'orders',
  filters: [{ column: 'status', op: 'eq', value: 'paid' }],
  sort: [{ column: 'created_at', dir: 'desc' }],
  limit: 20,
})
```

| Call | What it does |
| --- | --- |
| `info()` | The engine, the version, the name and what is allowed |
| `schema()` | Every table and view, with columns, foreign keys and comments |
| `indexes()` | Indexes by table |
| `structure({ schema, table })` | Columns, indexes and foreign keys of one table |
| `rows({ schema, table, limit, ... })` | Rows, with `filters`, `search`, `where`, `sort` and `offset` |
| `count({ schema, table, exact })` | How many rows there are or how many match |
| `cell({ schema, table, key, column })` | One value whole, when `rows` cut it |
| `save({ changes, dry })` | Inserts, updates and deletes in one transaction |
| `query({ sql, max })` | SQL, as in the console |

`rows` is a list of lists, in the order of `columns`.

## Filters

`op` is one of `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `contains`, `notContains`, `startsWith`, `endsWith`, `in`, `null` and `notNull`. `in` takes a list of up to 1,000 values. `null` and `notNull` take none. All filters have to match.

## Changes

```ts
await studio.api.save(
  {
    changes: [
      { op: 'update', schema: 'public', table: 'orders', key: { id: 7 }, set: { status: 'sent' } },
      { op: 'insert', schema: 'public', table: 'notes', values: { order_id: 7, text: 'Sent today' } },
      { op: 'delete', schema: 'public', table: 'carts', key: { id: 31 } },
    ],
  },
  { write: true, user: 'shipping job' },
)
```

`key` has the primary key of the row. A save takes up to 5,000 changes. With `dry: true` it returns the SQL it would run and saves nothing.

## Whom it is for

The last argument of every function here says whom it is for:

| | |
| --- | --- |
| `write` | Whether this call may write. What `write` says for the studio when left out |
| `user` | The name that `onQuery` and plugins get |
| `signal` | An `AbortSignal` that stops a read or a statement |
| `context` | What `db` gets, when it is a function |

```ts
await studio.api.query(
  { sql: 'select count(*) from orders' },
  { user: 'nightly report', signal: AbortSignal.timeout(5_000) },
)
```

## Errors

A call throws when it fails. Something the studio refuses is a `StudioError` with a `status`. An error from the database comes as its driver threw it, often with a `code`.

```ts
import { StudioError } from 'stroke-studio'

try {
  await studio.api.query({ sql })
} catch (error) {
  if (error instanceof StudioError) console.log(error.status, error.message)
  else throw error
}
```
