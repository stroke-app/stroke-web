import { createFileRoute, Link } from "@tanstack/react-router";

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
import { ORGANIZATION, seo, SITE_URL } from "#/lib/seo";
import { cn } from "#/lib/utils";

const REPO = "https://github.com/stroke-app/stroke/tree/nightly/sdk";

export const Route = createFileRoute("/sdk")({
  head: () =>
    seo({
      title: "Embed a database studio in your app: the Studio SDK · Stroke",
      description:
        "stroke-studio adds a database studio to Next.js, Hono, Express, Fastify, SvelteKit, Nuxt, Astro, Bun, Deno or Cloudflare Workers: rows, edits, SQL and a diagram, behind your own sign-in. No dependencies.",
      path: "/sdk",
      breadcrumbs: [{ name: "Studio SDK", path: "/sdk" }],
      schema: [
        {
          "@type": "SoftwareSourceCode",
          "@id": `${SITE_URL}/sdk#code`,
          name: "stroke-studio",
          description:
            "An npm package that puts a database studio, a reference and an MCP server on a route of your own backend.",
          url: `${SITE_URL}/sdk`,
          codeRepository: REPO,
          programmingLanguage: "TypeScript",
          runtimePlatform: ["Node.js", "Bun", "Deno", "Cloudflare Workers"],
          license: "https://www.apache.org/licenses/LICENSE-2.0",
          author: { "@id": `${SITE_URL}/#organization` },
        },
        ORGANIZATION,
      ],
    }),
  component: SdkPage,
});

const STUDIO = `const studio = createStudio({
  db: process.env.DATABASE_URL,
  password: process.env.STUDIO_PASSWORD,
  write: true,
})`;
/** The studio in a file of its own, for frameworks that route by files. */
const SHARED = `import { studio } from '@/lib/studio'`;
const MOUNTS = [
  {
    name: "Next.js",
    code: `// lib/studio.ts
import { createStudio } from 'stroke-studio'
import { pool } from '@/lib/db'

export const studio = createStudio({
  db: pool,
  password: process.env.STUDIO_PASSWORD,
  write: true,
})

// app/studio/[[...path]]/route.ts
import { toNextJsHandler } from 'stroke-studio/next-js'
${SHARED}

export const { GET, POST } = toNextJsHandler(studio)`,
  },
  {
    name: "Hono",
    code: `import { Hono } from 'hono'
import { createStudio } from 'stroke-studio'

${STUDIO}

const app = new Hono()
app.all('/studio/*', (c) => studio.handler(c.req.raw, c))

export default app`,
  },
  {
    name: "Express",
    code: `import express from 'express'
import { createStudio } from 'stroke-studio'
import { toNodeHandler } from 'stroke-studio/node'

${STUDIO}

const app = express()
app.use('/studio', toNodeHandler(studio))
app.listen(3000)`,
  },
  {
    name: "Fastify",
    code: `import Fastify from 'fastify'
import { createStudio } from 'stroke-studio'
import { toFastifyPlugin } from 'stroke-studio/fastify'

${STUDIO}

const app = Fastify()
app.register(toFastifyPlugin(studio), { prefix: '/studio' })
app.listen({ port: 3000 })`,
  },
  {
    name: "SvelteKit",
    code: `// src/routes/studio/[...path]/+server.ts
import { createStudio } from 'stroke-studio'
import { toSvelteKitHandler } from 'stroke-studio/svelte-kit'

${STUDIO}

export const { GET, POST } = toSvelteKitHandler(studio)`,
  },
  {
    name: "Nuxt",
    code: `// server/utils/studio.ts
import { createStudio } from 'stroke-studio'

export ${STUDIO}

// server/routes/studio/[...path].ts
export default defineEventHandler((event) =>
  studio.handler(toWebRequest(event), event))

// server/routes/studio/index.ts
export { default } from './[...path]'`,
  },
  {
    name: "Astro",
    code: `// src/pages/studio/[...path].ts
import { createStudio } from 'stroke-studio'
import { toAstroHandler } from 'stroke-studio/astro'

${STUDIO}

export const prerender = false
export const { GET, POST } = toAstroHandler(studio)`,
  },
  {
    name: "Bun",
    code: `import { createStudio } from 'stroke-studio'

${STUDIO}

Bun.serve({
  routes: { '/studio': studio.handler, '/studio/*': studio.handler },
})`,
  },
  {
    name: "Workers",
    code: `import { createStudio } from 'stroke-studio'

export default createStudio({
  db: (env) => env.DB, // a D1 binding
  auth: (request, env) =>
    request.headers.get('authorization') === \`Bearer \${env.STUDIO_TOKEN}\`,
})`,
  },
];

const DATABASES = [
  {
    name: "Driver",
    code: `// Or postgres, mysql2, mariadb, better-sqlite3,
// node:sqlite, bun:sqlite, PGlite, Bun's SQL
import { Pool } from 'pg'

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

createStudio({ db: pool, auth: isAdmin })`,
  },
  {
    name: "Neon",
    code: `import { neon } from '@neondatabase/serverless'

createStudio({ db: neon(process.env.DATABASE_URL), auth: isAdmin })`,
  },
  {
    name: "PlanetScale",
    code: `import { Client } from '@planetscale/database'

createStudio({
  db: new Client({ url: process.env.DATABASE_URL }),
  auth: isAdmin,
})`,
  },
  {
    name: "Turso",
    code: `import { createClient } from '@libsql/client'

createStudio({
  db: createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
  }),
  auth: isAdmin,
})`,
  },
  {
    name: "Cloudflare",
    code: `// D1
createStudio({ db: (env) => env.DB, auth: isAdmin })

// Postgres through Hyperdrive
createStudio({
  db: (env) => new Pool({ connectionString: env.HYPERDRIVE.connectionString }),
  auth: isAdmin,
})

// Inside a Durable Object
createStudio({ db: this.ctx.storage, auth: isAdmin })`,
  },
  {
    name: "Drizzle",
    code: `import { drizzle } from 'drizzle-orm/node-postgres'

const db = drizzle(process.env.DATABASE_URL)

createStudio({ db, auth: isAdmin })`,
  },
  {
    name: "Prisma",
    code: `import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from './generated/prisma/client'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

createStudio({ db: prisma, auth: isAdmin })`,
  },
];

const AUTH = [
  {
    name: "Better Auth",
    code: `createStudio({
  db: pool,
  auth: async (request) => {
    const session = await auth.api.getSession({ headers: request.headers })
    return session?.user.role === 'admin' && {
      user: session.user.email,
      write: true,
    }
  },
})`,
  },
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
    name: "People",
    code: `createStudio({
  db: pool,
  users: [
    { name: 'ana', password: process.env.STUDIO_ANA, write: true },
    { name: 'bo', password: process.env.STUDIO_BO },
  ],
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

const REFERENCE = [
  {
    name: "Reference",
    code: `import { createReference } from 'stroke-studio'

const docs = createReference({
  db: process.env.DATABASE_URL,
  password: process.env.DOCS_PASSWORD,
  about: 'The database behind the shop. Times are in UTC.',
  notes: {
    orders: 'One for each checkout.',
    'orders.total': 'The sum of its items, with tax.',
  },
})

app.all('/docs/*', (c) => docs.handler(c.req.raw, c))`,
  },
  {
    name: "In your page",
    code: `import { http, mountReference } from 'stroke-studio/client'

mountReference(document.querySelector('#docs'), {
  transport: http('/docs/'),
})`,
  },
  {
    name: "For agents",
    code: `# An MCP server that only reads
claude mcp add --transport http shop https://example.com/docs/mcp \\
  --header "Authorization: Bearer $DOCS_PASSWORD"

# Or files: an index, a page for each table, JSON and SQL
curl -H "Authorization: Bearer $DOCS_PASSWORD" \\
  https://example.com/docs/llms.txt`,
  },
];

/** From `npm run size` in sdk/ and the package's own tests. */
const NUMBERS = [
  { n: "0", what: "dependencies. It uses the database driver you already have." },
  { n: "22 KB", what: "of server code, gzipped. The page loads only when someone opens it." },
  {
    n: "80 KB",
    what: "for the whole page over the wire, and 47 KB for its typefaces. The browser keeps both.",
  },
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
  [
    "Add your own.",
    "Plugins can refuse a call, change its answer, or add a new one. Every call is a typed function too.",
  ],
];

function SdkPage() {
  return (
    <PageShell>
      <PageHeader
        title="A database studio in your own backend"
        description="One package and one route. Your team opens /studio in your app and gets the rows, the edits and the SQL, behind the sign-in you already have."
        actions={
          <>
            <a href="#mount" className={siteButton({ size: "lg" })}>
              Add it to your app
            </a>
            <Link to="/docs/sdk" className={siteButton({ size: "lg", variant: "secondary" })}>
              Read the docs
            </Link>
          </>
        }
        note="Apache-2.0. Node, Bun, Deno and Cloudflare Workers."
      />
      <div className={GUTTER}>
        <LiveStudio />
        <p className="mx-auto mt-3 max-w-[44rem] px-6 text-center text-[15px] text-pretty text-muted-foreground">
          The same shop runs on a server too, read-only on Cloudflare D1, at{" "}
          <a
            href="https://demo.stroke.click"
            className="text-foreground underline underline-offset-4"
          >
            demo.stroke.click
          </a>
          .
        </p>
      </div>

      <Section id="mount">
        <SectionIntro title="One route in the framework you use.">
          <p>
            Run these commands in your backend project. Setup detects your framework and database
            client, generates a password and starts in read-only mode. Follow the printed
            instructions to mount the route, then open <code>/studio</code> in your app.
          </p>
        </SectionIntro>
        <div className="mt-10 grid gap-10">
          <Code
            label="Package manager"
            files={[
              { name: "npm", code: "npm install stroke-studio\nnpx stroke-studio init" },
              { name: "pnpm", code: "pnpm add stroke-studio\npnpm exec stroke-studio init" },
              { name: "bun", code: "bun add stroke-studio\nbunx stroke-studio init" },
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
          title="Works with the database client you have."
          sub="A driver, a hosted database, or an ORM."
        />
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.4fr_1fr]">
          <Code label="Database" files={DATABASES} />
          <div className="space-y-5 text-[16px] leading-[1.55]">
            <Lead lead="Pass what your app uses.">
              The studio shares your pool. Neon, Supabase, PlanetScale, Turso, Cloudflare and any
              server you run yourself all work.
            </Lead>
            <Lead lead="ORMs too.">
              Drizzle, Prisma, TypeORM, Knex and Sequelize. It uses the client inside, so a decimal
              keeps its digits and a time its microseconds.
            </Lead>
            <Lead lead="Four databases.">
              PostgreSQL, MySQL, MariaDB and SQLite. SQL Server and MongoDB don't work yet.
            </Lead>
          </div>
        </div>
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
              Without a password or an authorization check, the studio refuses access. A missing
              environment variable can't leave it open.
            </Lead>
            <Lead lead="Yours alone.">
              Queries go from your server to your database. Nothing is sent to stroke.click.
            </Lead>
          </div>
        </div>
      </Section>

      <Section inner="pt-0 md:pt-0">
        <SectionIntro
          title="Docs for the database, from the same package."
          sub="Like an API reference, but for tables."
        />
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.4fr_1fr]">
          <Code label="Reference" files={REFERENCE} />
          <div className="space-y-5 text-[16px] leading-[1.55]">
            <Lead lead="Every table explained.">
              What it is for, its columns, what it points at and what points at it. The words are
              the comments in your database, or the notes you give it.
            </Lead>
            <Lead lead="Code to copy.">
              Read, insert, update and delete in SQL, Drizzle, Prisma, Kysely, Node.js or Python,
              written for that table.
            </Lead>
            <Lead lead="No rows unless you say so.">
              It shows how the database is made and can't write to it. With data turned on, a Run
              button reads the first ten rows.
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
      <Section id="agents" inner="pt-0 md:pt-0">
        <SectionIntro title="Set up Studio with your coding agent.">
          <p>
            Give your agent the integration guide for framework routes, database clients and access
            controls. It contains the SDK docs and examples, with no connection to your database.
          </p>
        </SectionIntro>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="/sdk/llms.txt" className={siteButton({ size: "lg" })}>
            Read llms.txt
          </a>
          <a
            href="https://www.npmjs.com/package/stroke-studio"
            className={siteButton({ size: "lg", variant: "secondary" })}
          >
            View on npm
          </a>
          <a href={REPO} className={siteButton({ size: "lg", variant: "secondary" })}>
            Read the source
          </a>
        </div>
      </Section>
    </PageShell>
  );
}
