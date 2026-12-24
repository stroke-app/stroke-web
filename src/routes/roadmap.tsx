import { createFileRoute, Link } from "@tanstack/react-router";

import { GUTTER, LINK, PageHeader, PageShell } from "#/components/page";
import { MEASURE, SPLIT, SplitHeading } from "#/components/rows";
import { SHIPPED_ENGINES } from "#/lib/engines";
import { MOBILE_REPO_URL } from "#/lib/mobile/links";
import { REPO_URL, seo } from "#/lib/seo";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/roadmap")({
  head: () =>
    seo({
      title: "Roadmap: what is next for Stroke, the open source database client",
      description:
        "What is planned for Stroke, what works today and is still in beta, and what has shipped.",
      path: "/roadmap",
      breadcrumbs: [{ name: "Roadmap", path: "/roadmap" }],
    }),
  component: RoadmapPage,
});

type Item = [title: string, body: React.ReactNode];

const NEXT: Item[] = [
  [
    "Signed builds",
    "Notarized on macOS and signed on Windows, so the first launch shows no warning. Sponsors pay for the certificates.",
  ],
  [
    "Backups from the website",
    "Start or schedule a backup on stroke.click. Your computer still runs it, and the site never sees a password.",
  ],
  [
    "Cloud backup runner",
    "Backups while your computer is off, for databases the internet can reach. You choose per connection.",
  ],
  ["Shared workspaces", "Connections, saved queries and dashboards for a team."],
  ["Test data", "Fill a table with realistic rows that respect its foreign keys."],
  [
    "Drawing relationships",
    "Connect two tables on the diagram and get the ALTER statement for the foreign key.",
  ],
  ["Writes for InfluxDB", "Add points and delete by time range. It is read-only today."],
];

const BETA: Item[] = [
  ["Studio SDK", "The web studio on a route of your own backend, from npm."],
  [
    "Phone app",
    <>
      Your databases on your phone, through an encrypted link to your computer or server. Not
      released yet, the work is{" "}
      <a href={MOBILE_REPO_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
        on GitHub
      </a>
      .
    </>,
  ],
  [
    "Shared web studio",
    "Send a link to a database you have open. Turn it on in Settings, under Labs.",
  ],
  ["Extensions", "Panels and formatters made by others. The API may still change."],
  ["ODBC", "Any database with an ODBC driver, with presets for Db2, SAP HANA, Teradata and more."],
  [
    "Cloud databases",
    "Snowflake, BigQuery, Google Spanner, Neo4j and InfluxDB work today and need more use before I call them done.",
  ],
];

const SHIPPED = [
  `${SHIPPED_ENGINES.length} databases`,
  "AI agent",
  "MCP server",
  "SQL notebooks",
  "Charts and dashboards",
  "Schema diagrams",
  "Migrations",
  "Schema snapshots and diffs",
  "Local database servers",
  "Databases in Docker",
  "Backup and restore",
  "Scheduled backups",
  "Encrypted share links",
  "Encrypted sync",
  "Sign-in for cloud providers",
  "Terminal tabs",
  "SSH tunnels",
  "Local AI models",
  "Themes",
  "Command palette",
];

function Group({ title, note, items }: { title: string; note: string; items: Item[] }) {
  return (
    <section aria-label={title} className={SPLIT}>
      <div className="lg:sticky lg:top-28 lg:self-start">
        <SplitHeading>{title}</SplitHeading>
        <p className="mt-1.5 text-[15px] text-faint">{note}</p>
      </div>
      <ul className={cn(MEASURE, "space-y-7")}>
        {items.map(([name, body]) => (
          <li key={name}>
            <h3 className="text-[1.25rem] leading-[1.3] font-medium tracking-[-0.025em]">{name}</h3>
            <p className="mt-1.5 text-[16px] leading-[1.55] text-pretty text-muted-foreground">
              {body}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RoadmapPage() {
  return (
    <PageShell>
      <PageHeader
        align="start"
        title="Roadmap"
        description={
          <>
            The order follows what people ask for. Missing something?{" "}
            <a
              href={`${REPO_URL}/issues`}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              Open an issue
            </a>
            .
          </>
        }
      />
      <div className={cn(GUTTER, "space-y-24 pb-28 md:space-y-32")}>
        <Group title="Next" note="Planned, not started" items={NEXT} />
        <Group title="In beta" note="Works today, still settling" items={BETA} />
        <section aria-label="Shipped" className={SPLIT}>
          <div>
            <SplitHeading>Shipped</SplitHeading>
            <p className="mt-1.5 text-[15px] text-faint">
              <Link to="/changelog" className="underline-offset-4 hover:underline">
                Every release
              </Link>
            </p>
          </div>
          <ul className="grid gap-x-10 gap-y-3 text-[17px] text-muted-foreground sm:grid-cols-2 xl:grid-cols-3">
            {SHIPPED.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
