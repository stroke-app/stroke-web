The studio doesn't start until you say who gets in. Set one of `password`, `users` or `auth`.

## One password

```ts
createStudio({
  db: pool,
  password: process.env.STUDIO_PASSWORD,
});
```

It needs at least 8 characters. The page asks for it and keeps a signed cookie for a week. Changing the password signs everyone out.

If the environment variable is missing, `createStudio` throws. A forgotten variable can't leave the studio open.

## People with names

```ts
createStudio({
  db: pool,
  users: [
    { name: "ana", password: process.env.STUDIO_ANA!, write: true },
    { name: "bo", password: process.env.STUDIO_BO! },
  ],
});
```

Ana can edit and Bo can look. The name shows in the studio and goes to `onQuery`. Take someone off the list, or change their password, and that person is signed out.

## Your own session

`auth` runs before every call. The first argument is the web `Request`, the second is what your framework has: Hono's context, or Express's request with the session on it.

```ts
createStudio({
  db: pool,
  auth: async (request, req) => {
    const user = req.session?.user;
    if (!user) return Response.redirect(new URL("/login", request.url));
    return { user: user.email, write: user.role === "admin" };
  },
});
```

| It returns        | What happens                                                 |
| ----------------- | ------------------------------------------------------------ |
| `true`            | The person gets in, with what `write` says for the studio    |
| `false`           | The person is kept out                                       |
| `{ user, write }` | The person gets in under that name, and may write or not     |
| A `Response`      | It is sent as it is, such as a redirect to your sign-in page |

An error that `auth` throws goes to your framework, like one from any other handler.

The page for [each framework](/docs/sdk/next-js) says what its second argument is.

## Better Auth

```ts file="studio.ts"
import { createStudio } from "stroke-studio";
import { auth } from "./auth.js";
import { pool } from "./db.js";

export const studio = createStudio({
  db: pool,
  auth: async (request) => {
    const session = await auth.api.getSession({ headers: request.headers });
    return session?.user.role === "admin" && { user: session.user.email, write: true };
  },
});
```

`role` comes from Better Auth's admin plugin. Without it, check something else you know about the person, such as an email address in a list.

## No sign-in

```ts
createStudio({ db: pool, auth: false });
```

This is for development. The studio then answers on localhost and private addresses only, and not at all when `NODE_ENV` is `production`. To use it on another host, behind a proxy that signs people in, name the host in `hosts`. Whoever can reach the server then gets in.

## Scripts and agents

With `password` or `users`, the [files and the MCP server for agents](/docs/sdk/agents) take the password in a header:

```sh
curl -H "Authorization: Bearer $STUDIO_PASSWORD" https://example.com/studio/llms.txt
```

Where people have names, the token is `name:password`. With `auth`, your function gets the request and decides.
