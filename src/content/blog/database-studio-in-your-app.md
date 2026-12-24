---
title: Put a database studio in your own app
description: How to add an admin page for your database to Next.js, Hono, Express or SvelteKit without building one, and how the options compare.
date: 2026-12-24
topic: Web studio and SDK
tags: SDK, Next.js, Guides
---

Every backend ends up needing a page where the team can look at rows and fix one. You can build it, run a separate admin tool, or mount a studio on a route of the app you have.

Mounting one takes two commands:

```sh
npm install stroke-studio
npx stroke-studio init
```

Start your app and open `/studio`. You get the tables, search and filters, edits, a SQL console, a diagram and CSV import, on your domain.

## What it looks like in Next.js

Two files. One makes the studio:

```ts
import pg from "pg";
import { createStudio } from "stroke-studio";

export const studio = createStudio({
  db: new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3 }),
  password: process.env.STUDIO_PASSWORD,
});
```

The other puts it on a route:

```ts
import { toNextJsHandler } from "stroke-studio/next-js";
import { studio } from "@/lib/studio";

export const { GET, POST } = toNextJsHandler(studio);
```

There are pages for [Hono](/docs/sdk/hono), [Express](/docs/sdk/express), [Fastify](/docs/sdk/fastify), [SvelteKit](/docs/sdk/sveltekit), [Nuxt](/docs/sdk/nuxt), [Astro](/docs/sdk/astro), [Bun](/docs/sdk/bun) and [Cloudflare Workers](/docs/sdk/cloudflare-workers).

## Who gets in

A password is enough to start. After that, pass a function that reads your own session, and decide per person whether they may write. It is read-only until you say otherwise. [Sign-in](/docs/sdk/sign-in) has examples.

## The other options

**Build it.** Right when the page is part of your product, with your own rules for each field. It is a lot of work for an internal table view.

**Prisma Studio, embedded.** Prisma publishes its studio as a React component, under Apache-2.0, for PostgreSQL, MySQL and SQLite. You render it in a React app and write the endpoint and the sign-in check around it. It suits a team that is on React and wants the component inside its own layout.

**A separate admin tool.** Retool, Appsmith and others do much more than rows: forms, workflows, many data sources. They are another service to run or pay for.

**stroke-studio.** It is a route and not a component, so it doesn't need React, and it works the same in Express as in Next.js. It has no dependencies, and signing in is part of it.

## See it first

[demo.stroke.click](https://demo.stroke.click) is the studio over a made-up shop on Cloudflare D1, read-only. The [SDK page](/sdk) has one you can edit, running in the page.
