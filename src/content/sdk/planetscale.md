For PlanetScale's MySQL, pass its own client or a `mysql2` pool.

```ts tab="@planetscale/database"
import { Client } from "@planetscale/database";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new Client({ url: process.env.DATABASE_URL }),
  password: process.env.STUDIO_PASSWORD,
});
```

```ts tab="mysql2"
import mysql from "mysql2/promise";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: mysql.createPool({ uri: process.env.DATABASE_URL, connectionLimit: 3 }),
  password: process.env.STUDIO_PASSWORD,
});
```

For PlanetScale's Postgres, do as on [PostgreSQL](/docs/sdk/postgresql).

## Read-only over HTTP

PlanetScale's client has no read-only transactions, so the studio decides by the text of the statement. For a studio that must never write, connect with a password that has the read-only role. The database then refuses writes too.

Each request stands alone, so the SQL console refuses `BEGIN`. Edits in the grid are still saved together.
