Pass a client from `@libsql/client`.

```ts file="studio.ts"
import { createClient } from "@libsql/client";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN,
  }),
  password: process.env.STUDIO_PASSWORD,
});
```

An address works too, with the token in it: `libsql://shop.turso.io?authToken=...`. The studio takes the token out of the address before it shows the host to anyone.

For a studio that must never write, use a token made for reading only:

```sh
turso db tokens create shop --read-only
```
