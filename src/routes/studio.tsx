import { createFileRoute, Link } from "@tanstack/react-router";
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
import { Code } from "#/components/sdk/code";
import { LiveStudio } from "#/components/sdk/live-studio";
import { seo } from "#/lib/seo";
import { forgetSession, takeSession, type Session } from "#/lib/studio-bridge";

// Most visits are to read the page below; the studio itself loads with a session.
const Studio = lazy(() =>
  import("#/components/studio/studio").then((m) => ({ default: m.Studio })),
);

export const Route = createFileRoute("/studio")({
  head: () =>
    seo({
      title: "Studio · Open your project's database with npx strokedb",
      description:
        "Run npx strokedb in your project. Your database opens in the Stroke app if you have it, or right here in the browser: rows, edits, SQL and a diagram for PostgreSQL, MySQL and SQLite.",
      path: "/studio",
      breadcrumbs: [{ name: "Studio", path: "/studio" }],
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
        eyebrow="Studio"
        title="Your project's database, one command away"
        description="Run npx strokedb in your project. It finds the database, and the studio opens in your browser: rows, edits, SQL and a diagram."
        actions={
          <>
            <a href="#run" className={siteButton({ size: "lg" })}>
              Open your database
            </a>
            <Link to="/sdk" className={siteButton({ size: "lg", variant: "secondary" })}>
              Put it in your app
            </Link>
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
            front of you.
          </Lead>
          <Lead lead="In your app.">
            <Link to="/sdk" className={LINK}>
              The SDK
            </Link>{" "}
            puts it on a route of your backend, behind your own sign-in.
          </Lead>
          <Lead lead="Shared from the desktop app.">
            <Link to="/download" className={LINK}>
              The app
            </Link>{" "}
            can share any SQL database it has open, from SQL Server to Snowflake.
          </Lead>
        </div>
      </Section>
    </PageShell>
  );
}
