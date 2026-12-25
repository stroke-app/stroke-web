import { createFileRoute, Link } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";

import {
  GUTTER,
  Lead,
  LINK,
  PageHeader,
  PageShell,
  Section,
  SectionIntro,
  siteButton,
} from "#/components/page";
import { PageLink } from "#/components/page-link";
import { Code } from "#/components/sdk/code";
import { LiveStudio } from "#/components/sdk/live-studio";
import { faqPage, LICENSE_URL, ORGANIZATION, seo, SITE_URL } from "#/lib/seo";
import { forgetSession, takeSession, type Session } from "#/lib/studio-bridge";

// Most visits are to read the page below; the studio itself loads with a session.
const Studio = lazy(() =>
  import("#/components/studio/studio").then((m) => ({ default: m.Studio })),
);

const STUDIO_FAQS: { q: string; a: string }[] = [
  {
    q: "How does Stroke Web Studio work?",
    a: "Run npx strokedb in your project folder. It detects DATABASE_URL, your .env files, or local SQLite files and opens a browser database studio on 127.0.0.1 — or opens in the Stroke desktop app if installed.",
  },
  {
    q: "Which databases does Stroke Web Studio support?",
    a: "npx strokedb supports PostgreSQL, MySQL, MariaDB, and SQLite directly. When shared from the Stroke desktop app, any SQL engine Stroke opens — including Cloudflare D1, Turso, SQL Server, Oracle, ClickHouse, and Snowflake — works in the browser studio too.",
  },
  {
    q: "Do my queries or data pass through stroke.click servers?",
    a: "No. Local sessions talk straight to your CLI on 127.0.0.1. Shared links (--share) use end-to-end AES-256-GCM encryption so stroke.click relays ciphertext only and can never read your rows.",
  },
  {
    q: "Can I embed the Web Studio in my own backend or Cloudflare Worker?",
    a: "Yes. Use the zero-dependency stroke-studio npm SDK to mount the same studio and auto-generated database reference on Next.js, Hono, Express, Fastify, SvelteKit, Nuxt, Astro, Bun, Deno, or Cloudflare Workers (D1, Durable Objects, Hyperdrive).",
  },
];

export const Route = createFileRoute("/studio")({
  head: () =>
    seo({
      title: "Web database studio: open your database in the browser (npx strokedb) · Stroke",
      description:
        "A free, open-source web database studio from one command (studio.stroke.click). npx strokedb opens PostgreSQL, MySQL, MariaDB or SQLite in your browser: rows, edits, SQL, ER diagrams, encrypted --share links, and MCP.",
      path: "/studio",
      breadcrumbs: [{ name: "Studio", path: "/studio" }],
      schema: [
        {
          "@type": "SoftwareApplication",
          "@id": `${SITE_URL}/studio#app`,
          name: "Stroke Web Studio (strokedb)",
          alternateName: ["Stroke web studio", "strokedb CLI", "studio.stroke.click"],
          description:
            "A command that opens a project's PostgreSQL, MySQL, MariaDB or SQLite database as a web studio, with encrypted --share links and an MCP server for AI agents.",
          url: `${SITE_URL}/studio`,
          applicationCategory: "DeveloperApplication",
          applicationSubCategory: "Database studio",
          operatingSystem: "macOS, Windows, Linux",
          softwareRequirements: "Node.js",
          isAccessibleForFree: true,
          license: LICENSE_URL,
          installUrl: "https://www.npmjs.com/package/strokedb",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          publisher: { "@id": `${SITE_URL}/#organization` },
        },
        faqPage(STUDIO_FAQS),
        ORGANIZATION,
      ],
    }),
  component: StudioPage,
});

function StudioPage() {
  // undefined until the browser has read the fragment; the server can't see it.
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => setSession(takeSession()), []);

  if (session) {
    return (
      <Suspense fallback={<div className="h-dvh bg-background" />}>
        <Studio
          session={session}
          onLeave={() => {
            forgetSession();
            setSession(null);
          }}
        />
      </Suspense>
    );
  }
  // Keep the landing page in the server HTML; a session swaps it out on load.
  return <StudioLanding />;
}

const RUN = [
  { name: "In your project", code: "npx strokedb" },
  { name: "Name a database", code: "npx strokedb postgres://user:pass@localhost:5432/app" },
  { name: "Open a file", code: "npx strokedb ./dev.db" },
  { name: "Share a link", code: "npx strokedb --share" },
];

const AGENT = [
  { name: "Claude Code", code: "claude mcp add strokedb -- npx -y strokedb mcp" },
  { name: "Codex", code: "codex mcp add strokedb -- npx -y strokedb mcp" },
];

function StudioLanding() {
  return (
    <PageShell>
      <PageHeader
        title="Your project's database, one command away"
        description="Run npx strokedb in your project. It finds the database, and the studio opens in your browser: rows, edits, SQL and a diagram."
        actions={
          <>
            <a href="#run" className={siteButton({ size: "lg" })}>
              Open your database
            </a>
            <PageLink to="/sdk" className={siteButton({ size: "lg", variant: "secondary" })}>
              Put it in your app
            </PageLink>
          </>
        }
        note="PostgreSQL, MySQL, MariaDB and SQLite. Free and open source."
      />
      <div className={GUTTER}>
        <LiveStudio />
      </div>

      <Section id="run">
        <SectionIntro title="One command." sub="Nothing to set up.">
          <p>
            It reads the address from <code>DATABASE_URL</code>, your <code>.env</code> files, or a
            SQLite file in the folder. If the Stroke app is installed, it opens there.
          </p>
        </SectionIntro>
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.4fr_1fr]">
          <Code label="Command" files={RUN} />
          <div className="space-y-5 text-[16px] leading-[1.55]">
            <Lead lead="It stays on your computer.">
              The page talks to the command in your terminal, on 127.0.0.1. Only the tab it opens
              can use it, and Ctrl+C ends it. Queries never go through stroke.click.
            </Lead>
            <Lead lead="Share it when you want.">
              A shared link opens the studio on any device, end-to-end encrypted. It is read-only
              unless you add <code className="font-mono text-[0.9em]">--write</code>, and it stops
              when the command does.
            </Lead>
            <Lead lead="Use Chrome, Edge or Firefox.">
              Safari doesn't let a secure page talk to a program on your own computer.
            </Lead>
          </div>
        </div>
      </Section>

      <Section inner="pt-0 md:pt-0">
        <SectionIntro title="Let your agent show you the data.">
          <p>
            Ask it to show you the users table and you get a link that opens it here. It can read
            the database and can't change it.
          </p>
        </SectionIntro>
        <div className="mt-10 max-w-[44rem]">
          <Code label="Agent" files={AGENT} />
        </div>
      </Section>

      <Section inner="pt-0 md:pt-0">
        <SectionIntro
          title="One studio in three places."
          sub="The database behind it decides what it can do."
        />
        <div className="mt-10 grid gap-x-10 gap-y-7 text-[16px] leading-[1.55] md:grid-cols-3">
          <Lead lead="In the browser.">
            Run <code className="font-mono text-[0.9em]">npx strokedb</code> for the project in
            front of you.{" "}
            <Link
              to="/blog/$slug"
              params={{ slug: "open-a-database-in-the-browser" }}
              className={LINK}
            >
              How it works
            </Link>
            .
          </Lead>
          <Lead lead="In your app.">
            <PageLink to="/sdk" className={LINK}>
              The SDK
            </PageLink>{" "}
            puts it on a route of your backend, behind your own sign-in.
          </Lead>
          <Lead lead="Shared from the desktop app.">
            <Link to="/download" className={LINK}>
              The app
            </Link>{" "}
            can share any SQL database it has open, from{" "}
            <Link to="/databases/$engine" params={{ engine: "postgresql" }} className={LINK}>
              PostgreSQL
            </Link>{" "}
            and{" "}
            <Link to="/databases/$engine" params={{ engine: "cloudflare-d1" }} className={LINK}>
              Cloudflare D1
            </Link>{" "}
            to SQL Server and Snowflake.
          </Lead>
        </div>
      </Section>

      <Section inner="pt-0 md:pt-0">
        <div className="grid grid-cols-1 gap-8 border-t border-border pt-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
          <div>
            <SectionIntro title="Web Studio FAQ." />
            <p className="mt-3 text-[15px] text-muted-foreground">
              Also see the{" "}
              <PageLink to="/sdk" className={LINK}>
                Studio SDK
              </PageLink>
              ,{" "}
              <PageLink to="/skill" className={LINK}>
                agent skill
              </PageLink>
              , and{" "}
              <Link to="/docs/mcp" className={LINK}>
                MCP docs
              </Link>
              .
            </p>
          </div>
          <div>
            {STUDIO_FAQS.map((item, i) => (
              <details key={item.q} className="group border-b border-border" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-[16px] font-medium tracking-[-0.01em] transition-colors duration-150 hover:text-soft [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <PlusIcon
                    className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-45"
                    strokeWidth={1.75}
                  />
                </summary>
                <p className="pb-5 text-[15px] leading-relaxed text-pretty text-muted-foreground">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
