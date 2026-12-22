import { createFileRoute } from "@tanstack/react-router";

import {
  GUTTER,
  Lead,
  PageHeader,
  PageShell,
  Section,
  SectionIntro,
  siteButton,
} from "#/components/page";
import { Code } from "#/components/sdk/code";
import { LiveStudio } from "#/components/sdk/live-studio";
import { seo } from "#/lib/seo";
import { cn } from "#/lib/utils";

const REPO = "https://github.com/stroke-app/stroke/tree/master/sdk";

export const Route = createFileRoute("/sdk")({
  head: () =>
    seo({
      title: "Studio SDK · A database studio on a route of your own backend",
      description:
        "stroke-studio adds a database studio to Hono, Express, Fastify, Next.js, Bun, Deno or Cloudflare Workers: rows, edits, SQL and a diagram, behind your own sign-in. No dependencies.",
      path: "/sdk",
      breadcrumbs: [{ name: "Studio SDK", path: "/sdk" }],
    }),
  component: SdkPage,
});

const STUDIO = `const studio = createStudio({
  db: process.env.DATABASE_URL,
  password: process.env.STUDIO_PASSWORD,
  write: true,
})`;
const MOUNTS = [
  {
    name: "Hono",
    code: `import { Hono } from 'hono'
import { createStudio } from 'stroke-studio'

${STUDIO}

const app = new Hono()
app.all('/studio/*', (c) => studio.fetch(c.req.raw))

export default app`,
  },
  {
    name: "Express",
    code: `import express from 'express'
import { createStudio } from 'stroke-studio'

${STUDIO}

const app = express()
app.use('/studio', studio.node)
app.listen(3000)`,
  },
  {
    name: "Next.js",
    code: `// app/studio/[[...path]]/route.ts
import { createStudio } from 'stroke-studio'
import { pool } from '@/lib/db'

export const { GET, POST } = createStudio({
  db: pool,
  password: process.env.STUDIO_PASSWORD,
  write: true,
})`,
  },
  {
    name: "Fastify",
    code: `import Fastify from 'fastify'
import { createStudio } from 'stroke-studio'

${STUDIO}

const app = Fastify()
app.register(studio.fastify, { prefix: '/studio' })
app.listen({ port: 3000 })`,
  },
  {
    name: "NestJS",
    code: `// main.ts
import { createStudio } from 'stroke-studio'

${STUDIO}

const app = await NestFactory.create(AppModule)
app.use('/studio', studio.node)
await app.listen(3000)`,
  },
  {
    name: "Bun",
    code: `import { createStudio } from 'stroke-studio'

${STUDIO}

Bun.serve({
  routes: { '/studio': studio.fetch, '/studio/*': studio.fetch },
})`,
  },
  {
    name: "Workers",
    code: `import { env } from 'cloudflare:workers'
import { createStudio } from 'stroke-studio'

const studio = createStudio({
  db: env.DB, // a D1 binding
  password: env.STUDIO_PASSWORD,
})

export default { fetch: studio.fetch }`,
  },
];

const AUTH = [
  {
    name: "Your session",
    code: `createStudio({
  db: pool,
  auth: async (request, req) => {
    const user = req.session?.user
    if (!user) return Response.redirect(new URL('/login', request.url))
    return { user: user.email, write: user.role === 'admin' }
  },
})`,
  },
  {
    name: "One password",
    code: `createStudio({
  db: pool,
  password: process.env.STUDIO_PASSWORD,
})`,
  },
  {
    name: "Hide and log",
    code: `createStudio({
  db: pool,
  auth: isAdmin,
  exclude: ['sessions', 'auth.*'],
  onQuery: ({ user, statements, ms }) =>
    log.info({ user, statements, ms }, 'studio'),
})`,
  },
];

/** From \`npm run size\` in sdk/ and the package's own tests. */
const NUMBERS = [
  { n: "0", what: "dependencies. It uses the database driver you already have." },
  { n: "17 KB", what: "of server code, gzipped. The page loads only when someone opens it." },
  { n: "52 KB", what: "for the whole page over the wire. The browser keeps it after that." },
];

const DOES = [
  [
    "Edit like a spreadsheet.",
    "Paste blocks, undo, review the SQL, then save it all in one transaction.",
  ],
  ["Follow the data.", "Jump along a foreign key either way, or see every table in a diagram."],
  [
    "Write SQL.",
    "It completes your tables and columns, points at the error, and draws the result.",
  ],
  [
    "Move rows in and out.",
    "Import CSV or JSON. Export CSV, JSON, SQL or Markdown, every row of it.",
  ],
  [
    "Read-only to start.",
    "The database enforces it with a read-only transaction. Writing is an option you turn on.",
  ],
  ["Seven databases.", "PostgreSQL, MySQL, MariaDB, SQLite, libSQL, PGlite and Cloudflare D1."],
];

function SdkPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Studio SDK"
        title="A database studio in your own backend"
        description="One package and one route. Your team opens /studio in your app and gets the rows, the edits and the SQL, behind the sign-in you already have."
        actions={
          <>
            <a href="#mount" className={siteButton({ size: "lg" })}>
              Add it to your app
            </a>
            <a href={REPO} className={siteButton({ size: "lg", variant: "secondary" })}>
              Read the source
            </a>
          </>
        }
        note="Apache-2.0. Node, Bun, Deno and Cloudflare Workers."
      />
      <div className={GUTTER}>
        <LiveStudio />
      </div>

      <Section id="mount">
        <SectionIntro title="One route in the framework you use.">
          <p>
            Install <code className="font-mono text-[0.88em] text-foreground">stroke-studio</code>,
            create the studio, and give it a path. There is no build step and nothing to host.
          </p>
        </SectionIntro>
        <div className="mt-10 grid gap-4">
          <Code
            label="Package manager"
            files={[
              { name: "npm", code: "npm install stroke-studio" },
              { name: "pnpm", code: "pnpm add stroke-studio" },
              { name: "bun", code: "bun add stroke-studio" },
            ]}
          />
          <Code label="Framework" files={MOUNTS} />
        </div>
      </Section>

      <Section className="pt-0" inner="pt-0 md:pt-0">
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-3">
          {NUMBERS.map(({ n, what }) => (
            <div key={n}>
              <dt className="text-[2.5rem] font-medium tracking-[-0.03em]">{n}</dt>
              <dd className="mt-1 text-[16px] leading-[1.5] text-pretty text-muted-foreground">
                {what}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section inner="pt-0 md:pt-0">
        <SectionIntro
          title="Your sign-in decides who gets in."
          sub="It won't start without an answer."
        />
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.4fr_1fr]">
          <Code label="Access" files={AUTH} />
          <div className="space-y-5 text-[16px] leading-[1.55]">
            <Lead lead="Per person.">
              Return who it is and whether they may write. The name shows in the studio and in your
              log.
            </Lead>
            <Lead lead="Closed by default.">
              With no password and no check, createStudio throws. A missing environment variable
              can't leave it open.
            </Lead>
            <Lead lead="Yours alone.">
              Queries go from your server to your database. Nothing is sent to stroke.click.
            </Lead>
          </div>
        </div>
      </Section>

      <Section inner="pt-0 md:pt-0">
        <SectionIntro title="The whole studio is in there." />
        <div
          className={cn(
            "mt-10 grid gap-x-10 gap-y-7 text-[16px] leading-[1.55] sm:grid-cols-2 lg:grid-cols-3",
          )}
        >
          {DOES.map(([lead, rest]) => (
            <Lead key={lead} lead={lead}>
              {rest}
            </Lead>
          ))}
        </div>
      </Section>
    </PageShell>
  );
}
