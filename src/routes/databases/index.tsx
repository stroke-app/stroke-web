import { createFileRoute, Link } from "@tanstack/react-router";
import { SearchIcon } from "lucide-react";
import { useState } from "react";

import { GUTTER, PageHeader, PageShell, siteButton } from "#/components/page";
import { CATEGORY_LABEL, ENGINES, type EngineCategory, SHIPPED_ENGINES } from "#/lib/engines";
import { itemList, ORGANIZATION, seo, softwareApplication } from "#/lib/seo";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/databases/")({
  head: () =>
    seo({
      title:
        "One client for PostgreSQL, Cloudflare D1, MySQL, MongoDB, Redis and 23 more databases · Stroke",
      description: `Stroke opens ${SHIPPED_ENGINES.length} databases from one free native app: PostgreSQL, Cloudflare D1, MySQL, SQL Server, Oracle, SQLite, MongoDB, Redis, ClickHouse, DynamoDB and more on Mac, Windows and Linux.`,
      path: "/databases",
      breadcrumbs: [{ name: "Databases", path: "/databases" }],
      schema: [
        softwareApplication({
          path: "/databases",
          description: `One free, open-source native database client for ${SHIPPED_ENGINES.length} built-in engines plus ODBC on macOS, Windows, and Linux.`,
        }),
        itemList(
          ENGINES.map((e) => ({
            name: e.searchTitle,
            path: `/databases/${e.slug}`,
            description: e.summary,
          })),
        ),
        ORGANIZATION,
      ],
    }),
  component: DatabasesPage,
});

const ORDER: EngineCategory[] = [
  "relational",
  "document",
  "key-value",
  "analytics",
  "search",
  "graph",
  "time-series",
  "odbc",
];

export function DatabasesNav({ current }: { current?: string }) {
  return (
    <nav aria-label="Databases">
      <p className="text-xs font-medium text-faint">Databases</p>
      <ul className="mt-3 border-l border-border">
        {ENGINES.map((e) => (
          <li key={e.slug}>
            <Link
              to="/databases/$engine"
              params={{ engine: e.slug }}
              className={cn(
                "-ml-px flex items-center gap-2 border-l py-1.5 pl-3.5 text-[13px] transition-colors",
                current === e.slug
                  ? "border-foreground font-medium text-foreground"
                  : "border-transparent text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              )}
            >
              <e.Icon
                className="size-3.5 shrink-0"
                color={current === e.slug ? e.color : "currentColor"}
                aria-hidden="true"
              />
              {e.name}
              {e.status !== "stable" && (
                <span className="ms-auto pe-2 text-[11px] text-faint">
                  {e.status === "beta" ? "Beta" : "Soon"}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function DatabasesPage() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<EngineCategory | "all">("all");
  const q = query.trim().toLowerCase();
  const matches = (e: (typeof ENGINES)[number]) =>
    (cat === "all" || e.category === cat) &&
    (!q || e.name.toLowerCase().includes(q) || e.summary.toLowerCase().includes(q));
  const shownCount = ENGINES.filter(matches).length;

  return (
    <PageShell>
      <PageHeader
        title={`${SHIPPED_ENGINES.length} databases. One app.`}
        description="SQL, documents, key-value, analytics and search, each with the editor, grid and AI it deserves. Pick yours to see what Stroke does with it."
      />

      <div
        className={cn(
          GUTTER,
          "flex flex-col gap-4 pb-8 md:flex-row md:items-center md:justify-between",
        )}
      >
        <div role="group" aria-label="Filter by kind" className="-ml-3 flex flex-wrap gap-0.5">
          {(["all", ...ORDER] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={cn(
                "h-8 rounded-full px-3 text-[14px] transition-colors duration-150",
                cat === c
                  ? "bg-ink/[0.08] text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {c === "all" ? "All" : CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>
        <label className="relative block md:w-72">
          <span className="sr-only">Search databases</span>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search databases"
            className="h-9 w-full rounded-full bg-ink/[0.05] pr-3 pl-9 text-[14px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
      </div>

      {shownCount === 0 && (
        <p className={cn(GUTTER, "border-t border-border py-16 text-[15px] text-muted-foreground")}>
          Nothing matches “{query}”. Stroke may not support it yet:{" "}
          <a
            href="https://github.com/stroke-app/stroke/issues"
            className="text-foreground underline underline-offset-4"
          >
            ask for it on GitHub
          </a>
          .
        </p>
      )}

      {ORDER.map((c) => {
        const list = ENGINES.filter((e) => e.category === c && matches(e));
        if (!list.length) return null;
        return (
          <section
            key={c}
            aria-labelledby={`cat-${c}`}
            className={cn(GUTTER, "grid gap-x-12 gap-y-6 py-10 lg:grid-cols-[11rem_minmax(0,1fr)]")}
          >
            <h2 id={`cat-${c}`} className="text-[1.375rem] tracking-[-0.025em]">
              {CATEGORY_LABEL[c]}
            </h2>
            <ul className="grid grid-cols-1 gap-x-12 gap-y-8 pt-1 sm:grid-cols-2">
              {list.map((e) => (
                <li key={e.slug}>
                  <Link
                    to="/databases/$engine"
                    params={{ engine: e.slug }}
                    className="group flex gap-4"
                  >
                    <e.Icon className="mt-0.5 size-5 shrink-0" color={e.color} aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="text-[16px] font-medium underline-offset-4 group-hover:underline">
                        {e.name}
                      </span>
                      {e.status !== "stable" && (
                        <span className="ml-2 text-[13px] text-faint">
                          {e.status === "beta" ? "Beta" : "Coming soon"}
                        </span>
                      )}
                      <span className="mt-1 block text-[15px] leading-relaxed text-pretty text-muted-foreground">
                        {e.summary}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section>
        <div
          className={cn(
            GUTTER,
            "flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center",
          )}
        >
          <p className="max-w-xl text-[18px] leading-snug tracking-[-0.01em]">
            One download opens all of them.{" "}
            <span className="text-muted-foreground">
              Same shortcuts, same editor, same AI, whatever you connect to.
            </span>
          </p>
          <Link to="/download" className={siteButton({ size: "lg" })}>
            Download Stroke
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
