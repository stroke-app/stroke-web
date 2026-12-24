Neon has two ways in. Pick by where your app runs.

```ts tab="HTTP"
import { neon } from "@neondatabase/serverless";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: neon(process.env.DATABASE_URL!),
  password: process.env.STUDIO_PASSWORD,
});
```

```ts tab="WebSocket pool"
import { Pool } from "@neondatabase/serverless";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new Pool({ connectionString: process.env.DATABASE_URL }),
  password: process.env.STUDIO_PASSWORD,
});
```

```ts tab="pg"
import pg from "pg";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3 }),
  password: process.env.STUDIO_PASSWORD,
});
```

## Which one

- **HTTP** suits serverless functions and Workers, because it holds no connection open. Each request stands alone, so the SQL console refuses `BEGIN`. Edits in the grid are still saved together.
- **A pool**, over WebSockets or with `pg`, suits a server that keeps running. Transactions work in the console.

Copy the address from Connect in the Neon console.
