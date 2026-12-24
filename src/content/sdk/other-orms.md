## TypeORM

Open the data source first, then pass it:

```ts file="studio.ts"
import { DataSource } from "typeorm";
import { createStudio } from "stroke-studio";

const dataSource = new DataSource({ type: "postgres", url: process.env.DATABASE_URL });
await dataSource.initialize();

export const studio = createStudio({
  db: dataSource,
  password: process.env.STUDIO_PASSWORD,
});
```

If your app opens it later, make `db` a function, and the studio asks for it with the first request:

```ts
createStudio({
  db: async () => (dataSource.isInitialized ? dataSource : dataSource.initialize()),
  password: process.env.STUDIO_PASSWORD,
});
```

## Knex

```ts file="studio.ts"
import knex from "knex";
import { createStudio } from "stroke-studio";

const db = knex({ client: "pg", connection: process.env.DATABASE_URL });

export const studio = createStudio({
  db,
  password: process.env.STUDIO_PASSWORD,
});
```

## Sequelize

```ts file="studio.ts"
import { Sequelize } from "sequelize";
import { createStudio } from "stroke-studio";

const sequelize = new Sequelize(process.env.DATABASE_URL!);

export const studio = createStudio({
  db: sequelize,
  password: process.env.STUDIO_PASSWORD,
});
```

## Kysely

Kysely keeps its connections to itself. Pass the pool you gave its dialect:

```ts file="studio.ts"
import { Kysely, PostgresDialect } from "kysely";
import { Pool } from "pg";
import { createStudio } from "stroke-studio";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export const db = new Kysely({ dialect: new PostgresDialect({ pool }) });

export const studio = createStudio({
  db: pool,
  password: process.env.STUDIO_PASSWORD,
});
```

## Any other library

Pass the pool or the address behind it. The studio only needs a client from [this list](/docs/sdk/databases).
