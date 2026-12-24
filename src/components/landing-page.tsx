import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronRightIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { AGENT_COMMANDS, CommandMenu } from "#/components/hero-commands";
import { HeroDownload } from "#/components/hero-download";
import { ArrowLink, GUTTER, Lead, LINK, PageShell } from "#/components/page";
import { LoopVideo } from "#/components/showcase";
import { SHIPPED_ENGINES } from "#/lib/engines";
import { FAQ_ITEMS } from "#/lib/faq";
import { SIGN_IN_PROVIDERS } from "#/lib/providers";
import { approvedReviewsQueryOptions } from "#/lib/reviews/functions";
import { cn } from "#/lib/utils";

/**
 * The home page: what Stroke is, then what it does, each with a real
 * screenshot next to a few plain sentences. No cards, no drawn mockups.
 */
export function LandingPage() {
  return (
    <PageShell>
      <Hero />
      <ProductTour />
      <Engines />
      <Providers />
      <Features />
      <Private />
      <Reviews />
      <Faq />
    </PageShell>
  );
}

/** Space above a section, the same everywhere on the page. */
const SECTION = cn(GUTTER, "mt-28 scroll-mt-24 md:mt-40");
const TEXT_LINK =
  "text-[var(--link)] underline decoration-ink/25 underline-offset-4 transition-colors duration-150 hover:decoration-ink";

function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      className="text-[1.75rem] leading-[1.15] tracking-[-0.035em] text-balance md:text-[2.25rem]"
    >
      {children}
    </h2>
  );
}

// ── Hero ─────────────────────────────────────────────────────────────────────

function Hero() {
  return (
    <section className={cn(GUTTER, "flex flex-col items-center pt-16 text-center md:pt-24")}>
      <h1 className="max-w-[60rem] text-[2.6rem] leading-[1.03] tracking-[-0.05em] text-balance sm:text-[3.5rem] md:text-[4.5rem]">
        The database client for you, your cloud, your backend and your agents.
      </h1>
      <p className="mt-6 max-w-[40rem] text-[18px] leading-[1.5] text-balance text-muted-foreground md:text-[21px]">
        One fast app for PostgreSQL, MongoDB, Redis and {SHIPPED_ENGINES.length - 3} more.
      </p>
      <div className="mt-9 flex flex-col items-center gap-x-8 gap-y-5 sm:flex-row">
        <HeroDownload install={false} compact />
        <Link to="/features" className={cn(LINK, "text-[18px]")}>
          See the features
          <ChevronRightIcon
            className="size-[18px] transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={2}
          />
        </Link>
      </div>
      {/* Installers on GitHub releases, without updates: 869 on 2026-12-24. */}
      <p className="mt-7 text-[15px] text-muted-foreground">
        Free and open source. Downloaded more than 800 times.
      </p>
    </section>
  );
}

// ── Product tour: a tab per screen ──────────────────────────────────────────

type Screen =
  | { kind: "image"; src: string; alt: string; width: number; height: number }
  | { kind: "video"; name: string; label: string; width: number; height: number };

const TOUR: { id: string; label: string; note: string; screen: Screen }[] = [
  {
    id: "browse",
    label: "Browse",
    note: "A MongoDB collection in the grid, with Postgres, Turso and more in the sidebar.",
    screen: {
      kind: "image",
      src: "/shots/mongo.webp",
      alt: "Stroke with a MongoDB orders collection open in the data grid",
      width: 1600,
      height: 1005,
    },
  },
  {
    id: "query",
    label: "Query",
    note: "A script's results, each statement in its own tab.",
    screen: {
      kind: "image",
      src: "/shots/multi-result.webp",
      alt: "The SQL editor with two result tabs",
      width: 1600,
      height: 1005,
    },
  },
  {
    id: "agents",
    label: "AI and MCP",
    note: "The assistant creating tables, every step listed.",
    screen: {
      kind: "image",
      src: "/shots/ai-steps.webp",
      alt: "The AI chat creating tables, each step listed",
      width: 1600,
      height: 1004,
    },
  },
  {
    id: "admin",
    label: "Server insights",
    note: "A Postgres 16 server's live connections, cache and writes.",
    screen: {
      kind: "image",
      src: "/shots/insights.webp",
      alt: "Instance insights for a Postgres 16 server",
      width: 1600,
      height: 1005,
    },
  },
  {
    id: "plan",
    label: "Query plan",
    note: "EXPLAIN as readable steps, the slowest one marked.",
    screen: {
      kind: "image",
      src: "/shots/query-plan.webp",
      alt: "A query plan drawn as steps with their cost",
      width: 1600,
      height: 1005,
    },
  },
];

/** A screenshot or a clip of the app, with nothing drawn around it. */
function Shot({ screen, eager }: { screen: Screen; eager?: boolean }) {
  return (
    <div
      className="keep-dark overflow-hidden rounded-xl bg-[#0b0b0b]"
      style={{ aspectRatio: `${screen.width} / ${screen.height}` }}
    >
      {screen.kind === "image" ? (
        <img
          src={screen.src}
          alt={screen.alt}
          width={screen.width}
          height={screen.height}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          decoding="async"
          className="block size-full object-cover object-top-left"
        />
      ) : (
        <LoopVideo
          media={{
            kind: "video",
            src: `/shots/${screen.name}.mp4`,
            poster: `/shots/${screen.name}-poster.webp`,
            width: screen.width,
            height: screen.height,
            label: screen.label,
          }}
        />
      )}
    </div>
  );
}

function ProductTour() {
  const [active, setActive] = useState(0);
  // A screen loads when its tab is first opened and stays, so going back is instant.
  const [seen, setSeen] = useState<ReadonlySet<number>>(new Set([0]));
  const show = (i: number) => {
    setActive(i);
    setSeen((s) => new Set(s).add(i));
  };
  return (
    <section className={cn(GUTTER, "mt-16 md:mt-20")} aria-label="Stroke, screen by screen">
      <div className="grid">
        {TOUR.map((t, i) =>
          seen.has(i) ? (
            <div
              key={t.id}
              className={cn("[grid-area:1/1]", i !== active && "invisible")}
              aria-hidden={i !== active}
            >
              <Shot screen={t.screen} eager={i === 0} />
            </div>
          ) : null,
        )}
      </div>
      <div
        role="tablist"
        aria-label="Screens"
        className="mt-6 flex [scrollbar-width:none] gap-6 overflow-x-auto sm:justify-center"
      >
        {TOUR.map((t, i) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={i === active}
            onClick={() => show(i)}
            className={cn(
              "h-10 shrink-0 text-[15px] font-medium transition-colors duration-150",
              i === active ? "text-foreground" : "text-faint hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <p
        className="mt-1 text-[15px] text-pretty text-muted-foreground sm:text-center"
        aria-live="polite"
      >
        {TOUR[active].note}
      </p>
    </section>
  );
}

// ── Databases ────────────────────────────────────────────────────────────────

function Engines() {
  return (
    <section className={SECTION} aria-labelledby="engines-title">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <Heading id="engines-title">{SHIPPED_ENGINES.length} databases in one app</Heading>
          <div className="mt-5 space-y-4 text-[16px] leading-[1.55]">
            <p className="text-pretty text-muted-foreground">
              Each has a view made for it: rows, documents, keys or a graph. The shortcuts stay the
              same.
            </p>
          </div>
        </div>
        <ul className="grid grid-cols-2 content-start gap-x-6 gap-y-1 sm:grid-cols-3">
          {SHIPPED_ENGINES.map((e) => (
            <li key={e.slug}>
              <Link
                to="/databases/$engine"
                params={{ engine: e.slug }}
                className="flex h-10 items-center gap-3 text-[15.5px] text-soft transition-colors duration-150 hover:text-foreground"
              >
                <e.Icon className="size-[18px] shrink-0" color={e.color} />
                <span className="truncate">{e.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ── Providers ────────────────────────────────────────────────────────────────

function Providers() {
  return (
    <section id="providers" className={SECTION} aria-labelledby="providers-title">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <Heading id="providers-title">Sign in and pick a database</Heading>
          <div className="mt-5 space-y-4 text-[16px] leading-[1.55]">
            <Lead lead="No connection string to copy.">
              Sign in to your provider in the browser. Stroke lists the databases on your account,
              and a click connects to one.
            </Lead>
            <Lead lead="Need a new one?">
              Create it from Stroke on Neon, Supabase, Prisma Postgres, TiDB Cloud, Turso, Nile and
              Cloudflare.
            </Lead>
            <p className="text-pretty text-muted-foreground">
              Upstash and PostHog connect with an API key.
            </p>
          </div>
        </div>
        <ul className="grid content-start gap-x-6 gap-y-7 sm:grid-cols-2">
          {SIGN_IN_PROVIDERS.map((p) => (
            <li key={p.name} className="flex gap-3.5">
              <p.Icon className="mt-[3px] size-5 shrink-0" color={p.color} />
              <div className="min-w-0">
                <h3 className="text-[17px] leading-[1.5] font-medium tracking-[-0.015em]">
                  {p.name}
                </h3>
                <p className="text-[15px] leading-normal text-pretty text-muted-foreground">
                  {p.note}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ── Features ─────────────────────────────────────────────────────────────────

type Feature = {
  id: string;
  title: string;
  points: { lead: string; body: React.ReactNode }[];
  action?: React.ReactNode;
  screen: Screen;
};

const image = (src: string, alt: string, width = 1600, height = 1005): Screen => ({
  kind: "image",
  src: `/shots/${src}.webp`,
  alt,
  width,
  height,
});

const FEATURES: Feature[] = [
  {
    id: "edit",
    title: "Edits wait until you apply them",
    points: [
      {
        lead: "Everything is staged first.",
        body: "Changed cells, new rows and pasted columns are marked in the grid. On Postgres, MySQL and SQLite they go in one transaction.",
      },
      {
        lead: "Read-only is a switch.",
        body: "Turn it on for a connection and it refuses writes.",
      },
    ],
    screen: image("staged-insert", "A new row staged in the grid, with an Apply button below"),
  },
  {
    id: "browse",
    title: "Large tables open right away",
    points: [
      {
        lead: "Rows stream to disk.",
        body: "The first ones show while the rest arrive, and memory stays flat.",
      },
      {
        lead: "Filter without SQL.",
        body: "Pick a column and a value. Column stats show nulls, distinct values, min and max.",
      },
    ],
    screen: image(
      "column-stats-close",
      "A table in Stroke's grid with a column's menu and its stats",
      1067,
      670,
    ),
  },
  {
    id: "query",
    title: "A SQL editor that knows your schema",
    points: [
      {
        lead: "Run the whole script.",
        body: "Each statement gets its own result: a table, JSON, a chart or a query plan.",
      },
      {
        lead: "Stop reaches the server.",
        body: "It cancels the query there, on every engine that can, and the connection stays open.",
      },
    ],
    screen: image("multi-result-close", "The SQL editor with two result tabs", 1067, 670),
  },
  {
    id: "nosql",
    title: "MongoDB, Redis and DynamoDB too",
    points: [
      {
        lead: "Build aggregations stage by stage.",
        body: "See what each one returns as you write it.",
      },
      {
        lead: "Redis has a live overview.",
        body: "Memory, hit ratio and pub/sub, next to the keys.",
      },
    ],
    screen: image(
      "mongo-aggregate-close",
      "A MongoDB aggregation built stage by stage in Stroke",
      1067,
      670,
    ),
  },
  {
    id: "agents",
    title: "Claude, Cursor and Codex can use it",
    points: [
      {
        lead: "Stroke has an MCP server.",
        body: "Agents read your schema and run queries through it, and each call is logged in the app.",
      },
      {
        lead: "You set the access.",
        body: "Each connection has its own level, and an agent can't go past it.",
      },
    ],
    action: <CommandMenu label="Add to your agent" items={AGENT_COMMANDS} />,
    screen: image("ai-steps-close", "The AI chat creating tables, each step listed", 1067, 670),
  },
  {
    id: "keys",
    title: "Get anywhere with ⌘K",
    points: [
      {
        lead: "Tables, tabs and commands in one search.",
        body: "It is Ctrl+K on Windows and Linux.",
      },
    ],
    screen: image("command-palette-crop", "The command palette over a table", 1000, 628),
  },
  {
    id: "backup",
    title: "Back up here, restore there",
    points: [
      {
        lead: "One .sql file.",
        body: "Export a database, or some of its tables, and restore it into another. D1 to Postgres works.",
      },
      {
        lead: "Seven engines.",
        body: "Postgres, MySQL, SQLite, D1, Turso, DuckDB and SQL Server.",
      },
    ],
    screen: {
      kind: "video",
      name: "backup",
      label: "Exporting 31 tables from a Cloudflare D1 database",
      width: 1600,
      height: 1008,
    },
  },
  {
    id: "share",
    title: "Send a result as a link",
    points: [
      {
        lead: "End-to-end encrypted.",
        body: "Share rows, a chart or a schema. Leave columns out or mask their values.",
      },
      {
        lead: "It ends when you say.",
        body: "Set an expiry, a view limit or a password, and revoke it any time.",
      },
    ],
    screen: image("share-rows-crop", "Choosing columns, masks and an expiry for a link", 1200, 754),
  },
];

function Features() {
  return (
    <>
      {FEATURES.map((f) => (
        <section key={f.id} id={f.id} className={SECTION} aria-labelledby={`${f.id}-title`}>
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
            <div>
              <Heading id={`${f.id}-title`}>{f.title}</Heading>
              <div className="mt-5 space-y-4 text-[16px] leading-[1.55]">
                {f.points.map((p) => (
                  <Lead key={p.lead} lead={p.lead}>
                    {p.body}
                  </Lead>
                ))}
              </div>
              {f.action && <div className="mt-6">{f.action}</div>}
            </div>
            <Shot screen={f.screen} />
          </div>
        </section>
      ))}
      <div className={cn(GUTTER, "mt-16 flex flex-wrap gap-x-8 gap-y-3")}>
        <ArrowLink to="/features">All features</ArrowLink>
        <ArrowLink to="/compare">Compare with TablePlus, DBeaver and others</ArrowLink>
      </div>
    </>
  );
}

// ── Privacy ──────────────────────────────────────────────────────────────────

const PRIVATE = [
  {
    lead: "Passwords stay in your keychain.",
    body: "Stroke connects from your computer, and credentials never touch our servers.",
  },
  {
    lead: "No telemetry, no account.",
    body: "The app sends no usage analytics. An account only adds sync, backups and shared links.",
  },
  {
    lead: "Sync is end-to-end encrypted.",
    body: "Connections and settings are encrypted before they leave your computer.",
  },
];

function Private() {
  return (
    <section className={SECTION} aria-labelledby="private-title">
      <Heading id="private-title">Your data stays with you</Heading>
      <div className="mt-6 grid gap-x-10 gap-y-6 text-[16px] leading-[1.55] md:grid-cols-3">
        {PRIVATE.map((p) => (
          <Lead key={p.lead} lead={p.lead}>
            {p.body}
          </Lead>
        ))}
      </div>
      <ArrowLink to="/security" className="mt-8">
        What Stroke stores, and where
      </ArrowLink>
    </section>
  );
}

// ── Reviews ──────────────────────────────────────────────────────────────────

function Reviews() {
  const { data: reviews } = useQuery(approvedReviewsQueryOptions());
  if (!reviews || reviews.length === 0) return null;
  return (
    <section className={SECTION} aria-labelledby="reviews-title">
      <Heading id="reviews-title">What people say</Heading>
      <div className="mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2">
        {reviews.slice(0, 6).map((r) => (
          <figure key={r.id}>
            <blockquote className="text-[19px] leading-[1.45] tracking-[-0.01em] text-pretty">
              “{r.body}”
            </blockquote>
            <figcaption className="mt-3 text-[15px] text-muted-foreground">
              {r.authorName}
              {r.title && `, ${r.title}`}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

// ── FAQ ──────────────────────────────────────────────────────────────────────

/** FAQ accordion. Rendered on the landing page and the /pricing page. */
export function Faq() {
  return (
    <section id="faq" className={SECTION} aria-labelledby="faq-title">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <Heading id="faq-title">Questions</Heading>
          <p className="mt-5 text-[16px] text-muted-foreground">
            Something else?{" "}
            <a href="mailto:support@stroke.click" className={TEXT_LINK}>
              Email me
            </a>
            . I answer every one.
          </p>
        </div>
        <div>
          {FAQ_ITEMS.map((item, i) => (
            <details key={item.q} className="group" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-3.5 text-[16px] font-medium tracking-[-0.01em] transition-colors duration-150 hover:text-soft [&::-webkit-details-marker]:hidden">
                {item.q}
                <PlusIcon
                  className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-45"
                  strokeWidth={1.75}
                />
              </summary>
              <p className="pb-5 text-[15.5px] leading-relaxed text-pretty text-muted-foreground">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// The pricing page reuses the plans block.
export { Pricing } from "#/components/pricing-plans";
