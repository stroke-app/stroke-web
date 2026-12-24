Everything `createStudio` takes.

| Option      | Default                         | What it does                                                                                                             |
| ----------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `db`        |                                 | A client, a connection string, or a function that gets the context and returns one. See [Databases](/docs/sdk/databases) |
| `password`  |                                 | One password for everyone                                                                                                |
| `users`     |                                 | People: `{ name, password, write }` each                                                                                 |
| `auth`      |                                 | A function that decides per request, or `false`. See [Sign-in](/docs/sdk/sign-in)                                        |
| `write`     | `false`                         | Allows edits, imports and SQL that writes                                                                                |
| `sql`       | `true`                          | The SQL console. It is off when `exclude` is set                                                                         |
| `exclude`   | `[]`                            | Tables nobody sees: `'sessions'`, `'auth.*'`                                                                             |
| `name`      | The database's                  | The name in the title, the sidebar and the sign-in                                                                       |
| `about`     |                                 | What there is to say about the database, in Markdown                                                                     |
| `notes`     |                                 | What tables and columns are for. See [Database reference](/docs/sdk/reference)                                           |
| `agents`    | `true`                          | The files and the MCP server [for agents](/docs/sdk/agents)                                                              |
| `theme`     | `'stroke'`                      | [How it looks](/docs/sdk/theming)                                                                                        |
| `customize` | `true`                          | The settings that change the look                                                                                        |
| `hosts`     | localhost and private addresses | Hosts that may be used with `auth: false`                                                                                |
| `timeout`   | `15000`                         | Milliseconds a statement may run                                                                                         |
| `maxRows`   | `1000`                          | Rows the console returns                                                                                                 |
| `plugins`   | `[]`                            | [Plugins](/docs/sdk/plugins)                                                                                             |
| `onQuery`   |                                 | Called with every edit and console statement                                                                             |

One of `password`, `users` and `auth` is required.

## All together

```ts file="studio.ts"
export const studio = createStudio({
  db: pool,
  auth: isAdmin,
  write: true,
  name: "Shop",
  exclude: ["sessions", "auth.*"],
  timeout: 30_000,
  onQuery: ({ user, statements, ms }) => log.info({ user, statements, ms }, "studio"),
});
```

## What it gives back

|                                    |                                                        |
| ---------------------------------- | ------------------------------------------------------ |
| `studio.handler(request, context)` | Answers a web `Request` with a `Response`              |
| `studio.fetch`                     | The same function, for a default export                |
| `studio.api`                       | [The studio's calls](/docs/sdk/api) as typed functions |
| `studio.call(name, body, by)`      | One call by its name, for a socket or RPC              |
| `studio.close()`                   | Ends the connections the studio opened itself          |

## What onQuery gets

| Field        |                                                         |
| ------------ | ------------------------------------------------------- |
| `kind`       | `query` for the console, `save` for an edit in the grid |
| `statements` | The statements in order, each with `sql` and `params`   |
| `user`       | The name from `auth` or `users`, when there is one      |
| `ms`         | How long it took                                        |
| `error`      | What went wrong, when something did                     |

An error thrown in `onQuery` is dropped, so a log that fails doesn't fail the query.
