Supabase is PostgreSQL, so pass a pool. The address is under Connect in the dashboard of your project.

```ts file="studio.ts"
import pg from "pg";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3 }),
  password: process.env.STUDIO_PASSWORD,
  exclude: ["auth.*", "storage.*", "vault.*"],
});
```

`supabase-js` doesn't work as `db`. It talks to Supabase's API and not to the database.

## Row level security

The address from the dashboard signs in as `postgres`, which row level security doesn't hold back. Whoever the studio lets in sees every row. Decide who that is in [`auth`](/docs/sdk/sign-in).

## Supabase's own tables

`exclude` hides them: `auth.*` has your people's accounts, and `vault.*` has secrets. Hiding tables also turns the SQL console off, because SQL could read them anyway. To have the console, leave `exclude` out, or give the studio a database role that can't read those schemas and set `sql: true`.
