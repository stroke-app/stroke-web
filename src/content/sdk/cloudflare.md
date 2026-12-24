## D1

Give the studio the binding. In a Worker, `db` can be a function of `env`:

```ts file="src/index.ts"
import { createStudio } from 'stroke-studio'

export default createStudio({
  db: (env) => env.DB,
  auth: (request, env) => request.headers.get('authorization') === `Bearer ${env.STUDIO_TOKEN}`,
})
```

`init` finds the name of the binding in your Wrangler config and writes this in place of the function:

```ts file="src/studio.ts"
import { env } from 'cloudflare:workers'
import { createStudio } from 'stroke-studio'

export const studio = createStudio({
  db: env.DB,
  password: env.STUDIO_PASSWORD,
})
```

[demo.stroke.click](https://demo.stroke.click) runs this way, over a made-up shop that anyone can read. [Its code](https://github.com/stroke-app/stroke/tree/nightly/examples/studio-d1) also limits what strangers can make D1 read.

## Durable Objects

A Durable Object with SQLite has a database of its own. Make the studio inside the object and send it the requests:

```ts file="src/room.ts"
import { DurableObject } from 'cloudflare:workers'
import { createStudio } from 'stroke-studio'

export class Room extends DurableObject<Env> {
  studio = createStudio({
    db: this.ctx.storage,
    password: this.env.STUDIO_PASSWORD,
  })

  fetch(request: Request) {
    return this.studio.handler(request)
  }
}
```

## Hyperdrive

Hyperdrive gives a connection string for PostgreSQL or MySQL. Open a pool with it:

```ts file="src/index.ts"
import { Pool } from 'pg'
import { createStudio } from 'stroke-studio'

export default createStudio({
  db: (env) => new Pool({ connectionString: env.HYPERDRIVE.connectionString }),
  auth: (request, env) => request.headers.get('authorization') === `Bearer ${env.STUDIO_TOKEN}`,
})
```

`pg` needs `nodejs_compat` in the compatibility flags of the Worker.

## Read-only and transactions

D1 and Durable Objects have no read-only mode, so the studio decides by the text of the statement. Each statement stands alone, so the SQL console refuses `BEGIN`. Edits in the grid are still saved together.
