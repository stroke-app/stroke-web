`studio.handler` takes a web `Request` and gives back a `Response`. A server that works that way needs nothing else, and `stroke-studio/node` covers those that have Node's `(req, res)`.

## Deno

```ts file="server.ts"
import { createStudio } from "npm:stroke-studio";
import pg from "npm:pg";

const studio = createStudio({
  db: new pg.Pool({ connectionString: Deno.env.get("DATABASE_URL") }),
  password: Deno.env.get("STUDIO_PASSWORD"),
});

Deno.serve((request) => {
  const { pathname } = new URL(request.url);
  if (pathname.startsWith("/studio")) return studio.handler(request);
  return new Response("Hello");
});
```

## node:http

```ts file="server.ts"
import { createServer } from "node:http";
import { toNodeHandler } from "stroke-studio/node";
import { studio } from "./studio.js";

const handle = toNodeHandler(studio);

createServer((req, res) => {
  if (req.url?.startsWith("/studio")) return handle(req, res);
  res.end("Hello");
}).listen(3000);
```

Anything built on `(req, res, next)`, such as Connect, takes `toNodeHandler(studio)` as middleware.

## H3

For version 2:

```ts file="server.ts"
app.all("/studio/**", (event) => studio.handler(event.req, event));
```

## Any other

Send every `GET`, `HEAD` and `POST` under the path to the handler. The path can be anything, and the studio finds out where it is by itself.

```ts
const response = await studio.handler(request, context);
```

`context` is yours. It goes to `auth`, to `db` when that is a function, and to plugins.

`studio.fetch` is the same function under the name Bun, Deno and Cloudflare look for, so a studio can be the default export of a file.
