What the studio says when something is off, and what to do about it.

## It doesn't start

**"say who gets in"**

None of `password`, `users` and `auth` is set. Set one of them. For development, `auth: false` works on localhost.

**"`password` is empty. Is the environment variable set?"**

`process.env.STUDIO_PASSWORD` is undefined. Node.js doesn't read `.env` by itself: start with `node --env-file=.env`. On a server, set the variable there.

**"`db` is empty. Is the environment variable set?"**

The same, for the address of the database.

**"`db` is one connection. Pass a pool"**

Use `new pg.Pool()` in place of `new pg.Client()`, or `mysql.createPool()` in place of `createConnection()`.

**"install pg or postgres to open a postgres database"**

`db` is a connection string and no client is installed. Install one. If one is installed, your code is bundled and the bundler left it out: import the client and pass it, as on [the database's page](/docs/sdk/databases).

**"I don't know this database client"**

The object isn't a client from [this list](/docs/sdk/databases). Pass the pool or the address behind it.

## The page is a 404

- **`/studio` is a 404, and `/studio/x` works.** The route doesn't match its own root. Next.js needs double brackets, `[[...path]]`. Nuxt and SolidStart need an `index.ts` next to the catch-all route.
- **Everything is a 404.** Another route or a static host answers first. Mount the studio before a catch-all of your own.

## The page is there, and calls fail

**"That came from another site."**

Over plain HTTP, this means a proxy in front of your app changed `Host`. Use HTTPS, or have the proxy send `X-Forwarded-Host`. See [Production](/docs/sdk/production).

**"This studio has no sign-in (auth: false), so it only answers on this machine and its network"**

Set `password` or `auth`, or name the host in `hosts`.

**"Too many tries. Wait a minute."**

Ten wrong passwords in a minute for that name.

## Something can't be done

**"This studio is read-only."**

`write` isn't on, or `auth` returned `write: false` for you.

**"SQL is turned off in this studio."**

`sql` is `false`, or `exclude` is set, which turns the console off. Set `sql: true` to have both, and know that SQL can then read the hidden tables.

**"has no primary key, so a row can only be changed with SQL"**

Add a primary key to the table, or edit it in the console.

**"This database gets each statement on its own, so a transaction can't be opened here."**

The client works over HTTP, or it is D1. Use a pool for transactions in the console.

**A statement is stopped after 15 seconds**

It ran longer than `timeout`. Raise it if the query should take that long. PostgreSQL says "canceling statement due to statement timeout".

## Still stuck

[Open an issue](https://github.com/stroke-app/stroke/issues) with the error, your framework and your database client. Leave out the address of the database.
