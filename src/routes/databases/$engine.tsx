import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeftIcon, CheckIcon } from "lucide-react";

import { SmartDownloadButton } from "#/components/download-button";
import { GuideBody } from "#/components/guide";
import { GUTTER, PageShell, siteButton } from "#/components/page";
import { type Guide, GUIDES } from "#/lib/engine-guides";
import { CATEGORY_LABEL, type Engine, engineBySlug, ENGINES } from "#/lib/engines";
import { faqPage, ORGANIZATION, seo, softwareApplication } from "#/lib/seo";
import { cn } from "#/lib/utils";

/** Builds a rich, factual guide for engines that don't have a hand-written entry in GUIDES yet. */
function guideForEngine(e: Engine): Guide {
  const custom = GUIDES[e.slug];
  if (custom) return custom;
  const odbc = e.via === "odbc";
  return {
    sections: [
      {
        title: `Native ${e.name} client for Mac, Windows and Linux`,
        text: [
          `Stroke connects to ${e.name} directly from macOS (Apple Silicon and Intel), Windows (.exe, .msi, Scoop), and Linux (AppImage, .deb, .rpm, Arch AUR) with no Java runtime and no Electron overhead.`,
          odbc
            ? `Stroke bundles the ODBC driver manager (unixODBC on macOS and Linux, the system manager on Windows), so you only install the vendor's ${e.name} ODBC driver.`
            : `Passwords, API tokens, and keys stay in your operating system keychain, and query results never pass through Stroke's servers.`,
        ],
      },
      {
        title: `AI assistant, skills and MCP for ${e.name}`,
        text: [
          `Ask Stroke's built-in AI assistant about your ${e.name} schema in plain language, or turn on the local MCP server (http://127.0.0.1:4319/mcp) so Claude Code, Codex, and Cursor can inspect tables and run queries strictly within the access level you choose.`,
        ],
      },
    ],
    faq: [
      {
        q: `Is there a free ${e.name} GUI client?`,
        a: `Yes. Stroke is free and open source under Apache-2.0 with every ${e.name} feature unlocked — no trial, no license key, and no telemetry.`,
      },
      {
        q: `Which operating systems does Stroke's ${e.name} client run on?`,
        a: `Stroke runs natively on macOS (Apple Silicon and Intel), Windows (64-bit), and Linux (AppImage, .deb, .rpm, and Arch AUR).`,
      },
      {
        q: `Do my ${e.name} credentials or data pass through Stroke's servers?`,
        a: `No. Stroke connects directly from your machine to ${e.name}, keeps secrets in your OS keychain, and supports read-only mode so production stays protected.`,
      },
    ],
    next: [
      { label: "Download for Mac", href: "/download/macos" },
      { label: "Download for Linux", href: "/download/linux" },
      { label: "MCP for AI agents", href: "/docs/mcp" },
      ...(odbc ? [{ label: "ODBC setup guide", href: "/docs/odbc" }] : []),
      { label: "Compare database clients", href: "/compare" },
    ],
  };
}

export const Route = createFileRoute("/databases/$engine")({
  loader: ({ params }) => {
    const engine = engineBySlug(params.engine);
    if (!engine) throw notFound();
    return { slug: engine.slug };
  },
  head: ({ params }) => {
    const e = engineBySlug(params.engine);
    if (!e) return {};
    const guide = guideForEngine(e);
    return seo({
      title: `${e.searchTitle} · Stroke`,
      description: e.summary,
      path: `/databases/${e.slug}`,
      breadcrumbs: [
        { name: "Databases", path: "/databases" },
        { name: e.name, path: `/databases/${e.slug}` },
      ],
      schema: [
        softwareApplication({
          path: `/databases/${e.slug}`,
          description: e.summary,
          featureList: e.highlights,
          keywords: `${e.name} GUI, ${e.name} client, ${e.name} database viewer, ${e.name} Mac Linux Windows`,
        }),
        faqPage(guide.faq),
        ORGANIZATION,
      ],
    });
  },
  component: EnginePage,
});

function EnginePage() {
  const { slug } = Route.useLoaderData();
  const e = engineBySlug(slug)!;
  const others = ENGINES.filter((x) => x.slug !== e.slug && x.status !== "soon")
    .sort((a, b) => Number(b.category === e.category) - Number(a.category === e.category))
    .slice(0, 6);
  const guide = guideForEngine(e);
  const highlights = [
    ...e.highlights,
    `Ask the built-in AI about your ${e.name} data in plain words; it reads the schema first and asks before anything destructive`,
  ];

  return (
    <PageShell>
      <section className="relative isolate overflow-hidden">
        <div className={cn(GUTTER, "pt-14 pb-12 md:pt-20 md:pb-16")}>
          <Link
            to="/databases"
            className="group inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon className="size-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
            All databases
          </Link>
          <div className="mt-8 flex items-center gap-4">
            <e.Icon className="size-8" color={e.color} aria-hidden="true" />
            <span className="text-[14px] text-muted-foreground">
              {CATEGORY_LABEL[e.category]} database
              {e.status === "beta" ? " · Beta" : e.status === "soon" ? " · Coming soon" : ""}
            </span>
          </div>
          <h1 className="mt-6 max-w-3xl text-[2.375rem] text-balance md:text-[3.25rem]">
            {e.searchTitle}
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-[1.6] text-pretty text-muted-foreground">
            {e.summary}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <SmartDownloadButton size="lg" variant="default" alternates={false} />
            <Link to="/pricing" className={siteButton({ variant: "secondary", size: "lg" })}>
              Free, and open source
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="what">
        <div className={cn(GUTTER, "pt-8 pb-8 md:pt-10")}>
          <h2 id="what" className="text-[1.75rem] md:text-[2.25rem]">
            What you can do with {e.name}
          </h2>
        </div>
        <ul className={cn(GUTTER, "grid grid-cols-1 gap-x-16 gap-y-5 md:grid-cols-2")}>
          {highlights.map((h) => (
            <li key={h} className="flex gap-3.5 text-[16px] leading-relaxed text-pretty text-soft">
              <CheckIcon
                className="mt-1 size-4 shrink-0 text-muted-foreground"
                strokeWidth={2}
                aria-hidden="true"
              />
              {h}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="connect">
        <div
          className={cn(
            GUTTER,
            "grid grid-cols-1 gap-10 py-16 md:py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16",
          )}
        >
          <div>
            <h2 id="connect" className="text-[1.75rem] md:text-[2.25rem]">
              Connect to {e.name}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-muted-foreground">
              Credentials stay in your OS keychain, never on our servers.
            </p>
          </div>
          <ol className="space-y-4">
            {e.connect.map((c, i) => (
              <li key={c} className="flex gap-4 text-[16px] leading-relaxed text-pretty text-soft">
                <span className="text-faint tabular-nums">{i + 1}</span>
                {c}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {guide && <GuideBody guide={guide} asked={`Questions about ${e.name}`} />}

      {others.length > 0 && (
        <section aria-labelledby="also">
          <h2
            id="also"
            className={cn(
              GUTTER,
              "pt-24 pb-6 text-[15px] font-medium tracking-normal text-muted-foreground",
            )}
          >
            Also in Stroke
          </h2>
          <ul className={cn(GUTTER, "flex flex-wrap gap-x-8 gap-y-4")}>
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  to="/databases/$engine"
                  params={{ engine: o.slug }}
                  className="flex items-center gap-2.5 text-[15px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  <o.Icon className="size-[18px]" color={o.color} aria-hidden="true" />
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </PageShell>
  );
}
