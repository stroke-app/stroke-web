Pass the Prisma client. It needs a driver adapter, which Prisma 7 always has.

```ts file="studio.ts"
import { PrismaPg } from "@prisma/adapter-pg";
import { createStudio } from "stroke-studio";
import { PrismaClient } from "./generated/prisma/client.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

export const studio = createStudio({
  db: prisma,
  password: process.env.STUDIO_PASSWORD,
});
```

You can also pass the adapter alone. That is what `init` writes when `@prisma/adapter-pg` is installed:

```ts file="studio.ts"
import { PrismaPg } from "@prisma/adapter-pg";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  password: process.env.STUDIO_PASSWORD,
});
```

## Without an adapter

An older Prisma client with no adapter has nothing the studio can use. Pass the address of the database, and install `pg` or `mysql2` for it. Settings in the address that only Prisma reads, such as `?schema=public` and `connection_limit`, are left out.

## Tables and models

The studio shows the tables in the database, with the names they have there. A model with `@@map("orders")` is `orders`. Prisma's own `_prisma_migrations` is a table too. Hide it with `exclude`, which turns the SQL console off unless `sql` is `true`.
