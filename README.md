# stroke.click

The website of [Stroke](https://github.com/stroke-app/stroke), the free, open source database client for PostgreSQL, MySQL, SQLite, MongoDB, Redis and 23 more. It holds the [downloads](https://stroke.click/download), the [docs](https://stroke.click/docs), the [web studio](https://studio.stroke.click), the [Studio SDK docs](https://stroke.click/docs/sdk) and the server side of accounts, sync and shared links.

It runs on Cloudflare Workers with D1, and is built with TanStack Start, React and Tailwind.

## Run it

Needs a current Node.js and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev
```

`pnpm dev` applies the D1 migrations to a local database first. The server reads its secrets from `.dev.vars`. The names are in [`src/env/server.ts`](src/env/server.ts), which says which ones are optional.

## Check and deploy

```sh
pnpm lint
pnpm build
pnpm run deploy
```

`pnpm run deploy` also applies the migrations to the live database.

## License admin API

| Request | What it does |
| --- | --- |
| `POST /api/admin/license/revoke` | Revoke a license, by `license_key` or `user_id` |
| `POST /api/admin/license/unrevoke` | Restore a revoked license |
| `GET /api/admin/license/info` | Show a license and its active devices |
| `DELETE /api/admin/license/info` | Clear every device of a license |
