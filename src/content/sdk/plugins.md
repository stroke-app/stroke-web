A plugin has an `id` and any of three parts: hooks around the studio's calls, calls of its own, and options it brings.

## Refuse something

```ts file="no-deletes.ts"
import { StudioError, type StudioPlugin } from "stroke-studio";

export const noDeletes = () =>
  ({
    id: "no-deletes",
    hooks: {
      before(call) {
        if (call.name === "save" && call.body.changes.some((c) => c.op === "delete")) {
          throw new StudioError("Rows are archived here, not deleted.", 403);
        }
      },
    },
  }) satisfies StudioPlugin;
```

```ts file="studio.ts"
export const studio = createStudio({
  db: pool,
  auth: isAdmin,
  write: true,
  plugins: [noDeletes()],
});
```

The person sees the text of the `StudioError`. Any other error goes to your framework, and the person doesn't see what it says.

A plugin like this refuses edits in the grid. Somebody who may write can still run `delete` in the SQL console, unless you check `query` too or set `sql: false`.

## Change an answer

`hooks.after` gets the result, and what it returns goes out in its place. This one hides email addresses from people who can't write:

```ts file="mask-emails.ts"
import type { StudioPlugin } from "stroke-studio";

export const maskEmails = () =>
  ({
    id: "mask-emails",
    hooks: {
      after(call) {
        if (call.write || call.name !== "rows") return;
        const at = call.result.columns.indexOf("email");
        if (at < 0) return;
        return {
          ...call.result,
          rows: call.result.rows.map((row) => row.map((value, i) => (i === at ? "***" : value))),
        };
      },
    },
  }) satisfies StudioPlugin;
```

It covers the grid only. The value is still in `cell` and in the SQL console, so set `sql: false` and handle `cell` the same way before you count on it.

## Add a call

```ts file="biggest.ts"
import type { EndpointCall, StudioPlugin } from "stroke-studio";

export const biggest = () =>
  ({
    id: "biggest",
    endpoints: {
      biggest: {
        async handler({ body, api }: EndpointCall<{ limit?: number }>) {
          const { tables } = await api.schema();
          return tables
            .sort((a, b) => (b.rows ?? 0) - (a.rows ?? 0))
            .slice(0, body.limit ?? 5)
            .map((t) => t.name);
        },
      },
    },
  }) satisfies StudioPlugin;
```

It answers at `POST /studio/api/biggest` for people the studio lets in, and on your server as a typed function:

```ts
const names = await studio.api.biggest({ limit: 3 }); // string[]
```

`body` comes from outside, so check it. With `write: true` next to `handler`, the call is only for those who may write. Its `api` has the rights of whoever is asking.

## The parts

| Part                 | When it runs                                                                          |
| -------------------- | ------------------------------------------------------------------------------------- |
| `init(options)`      | When the studio is made. Options it returns count where the app set none              |
| `hooks.before(call)` | Before a call reaches the database. Throw to refuse it, or return another body for it |
| `hooks.after(call)`  | After a call that worked. A save is in the database by then                           |
| `endpoints`          | Calls of its own, by name                                                             |

Hooks get `name`, `body`, `user`, `write`, `context` and `signal`, and `after` gets `result` too. Checking `call.name` tells TypeScript what is in `body`. Hooks run in the order of `plugins`, around [the studio's calls](/docs/sdk/api) and not around a plugin's own.

End a plugin with `satisfies StudioPlugin`, so its calls keep their types.
