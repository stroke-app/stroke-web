A studio is a way into your database. This is what it does to keep people inside the rights you gave them, and what is left to you.

## Read-only is the default

Nobody can edit until you set `write`, for the studio or per person. The database enforces it where it can:

| Database                                  | How a read is kept from writing                              |
| ----------------------------------------- | ------------------------------------------------------------ |
| PostgreSQL, MySQL, MariaDB                | A `READ ONLY` transaction. A function that writes fails too  |
| SQLite                                    | `query_only` is on                                           |
| D1, Durable Objects, PlanetScale's client | They have no such mode, so the text of the statement decides |

A person who can only read runs one statement at a time in the console: `SELECT`, `WITH`, `EXPLAIN` or `SHOW`.

## Hidden tables

```ts
createStudio({
  db: pool,
  auth: isAdmin,
  exclude: ["sessions", "auth.*"],
});
```

The tables are gone from the list, the diagram and the calls. The SQL console is off then, because SQL could read them anyway. If you turn it back on with `sql: true`, `exclude` is only tidiness.

For a hard limit, connect the studio with a database role that can't read those tables.

## Edits

A save is one transaction. If a row you edited is gone, or the database refuses one change, nothing is saved. An import of more than 1,000 rows goes in 1,000 at a time.

A row can be edited when its table has a primary key. Without one, it takes SQL.

## In the browser

- Calls from other sites are refused, even with someone's cookies attached.
- The page runs under a strict content security policy and loads nothing from another host.
- The sign-in cookie is `HttpOnly` and `SameSite=Strict`, and `Secure` over HTTPS.
- Ten wrong passwords in a minute for one name stop further tries for that name until the minute is over. The count is kept in memory, so each instance of your app has its own.

## A log of who did what

`onQuery` hears about every edit and every console statement:

```ts
createStudio({
  db: pool,
  auth: isAdmin,
  write: true,
  onQuery: ({ user, kind, statements, ms, error }) =>
    log.info({ user, kind, statements, ms, error }, "studio"),
});
```

`statements` has the parameters, so the log has whatever people typed into cells. Browsing rows isn't logged.

## Where data goes

From your server to your database and to the person's browser. The studio sends nothing to stroke.click or anyone else, and has no telemetry.

## Reporting a problem

See [Security](/security) for how to report a vulnerability.
