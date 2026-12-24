## Before you deploy

1. Set the variables on your server: the address of the database, and `STUDIO_PASSWORD` if you use a password. The env file on your computer stays there.
2. Decide who may write. The studio is read-only until you set `write`.
3. Serve it over HTTPS. The password and the rows go over the wire like everything else in your app.
4. Log what people do with [`onQuery`](/docs/sdk/security).

## Behind a proxy

The studio refuses calls that come from another site. Over HTTPS the browser says where a call comes from. Over plain HTTP it doesn't, so the studio compares `Origin` with its own host. If your proxy changes `Host`, have it send the first one as `X-Forwarded-Host`, or those calls are refused.

Send `X-Forwarded-Proto` too, so the sign-in cookie is marked `Secure`.

## Serverless

- Pass a client and not a connection string on Vercel and Cloudflare. See [Databases](/docs/sdk/databases).
- Each instance opens its own connections. Keep the pool small, use the pooled address of your host, or use a client over HTTP such as [`neon()`](/docs/sdk/neon).
- A platform stops a function after its own limit. If that is shorter than `timeout`, lower `timeout` below it, so people see why a statement ended.

## Far from the server

Node.js closes a connection after 5 seconds of quiet, and the next click has to open one. For people far away, this saves that trip:

```ts
server.keepAliveTimeout = 120_000;
```

## Several instances

Any instance accepts the sign-in cookie, because it is signed with a key made from the password. There is no session to store.

Wrong passwords are counted in the memory of each instance. For a limit across all of them, put one in front of `/studio/api/login`.

## Leave it out of production

Mount the route only where you want it:

```ts
if (process.env.NODE_ENV !== "production") {
  app.use("/studio", toNodeHandler(studio));
}
```
