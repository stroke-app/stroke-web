import { createFileRoute, Link } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";

import { CopyButton } from "#/components/copy-command";
import { DocsNav, NextLinks, PageBody, PageHeader, PageShell, SideNav } from "#/components/page";
import { PageLink } from "#/components/page-link";
import { Code } from "#/components/sdk/code";
import { faqPage, ORGANIZATION, seo, techArticle } from "#/lib/seo";

const MCP_FAQS: { q: string; a: string }[] = [
  {
    q: "How do I connect Claude Code or Codex to my database with Stroke?",
    a: "Turn on the MCP server inside Stroke, then run claude mcp add --transport http stroke http://127.0.0.1:4319/mcp for Claude Code or codex mcp add stroke --url http://127.0.0.1:4319/mcp for Codex.",
  },
  {
    q: "Which databases work over Stroke's MCP server?",
    a: "All 28+ built-in engines and ODBC connections in Stroke — including PostgreSQL, Cloudflare D1, MySQL, MariaDB, SQLite, Turso, SQL Server, Oracle, MongoDB, Redis, ClickHouse, DuckDB, Elasticsearch, OpenSearch, and Neo4j.",
  },
  {
    q: "How does Stroke stop an AI agent from running destructive SQL?",
    a: "Each connection has an access level (read only, read and write, schema changes, or full access). Stroke checks every statement locally and refuses anything above that level, whatever the model sends.",
  },
];

export const Route = createFileRoute("/docs/mcp")({
  head: () =>
    seo({
      title: "Database MCP server for Claude Code, Cursor and Codex · Stroke docs",
      description:
        "Connect the Stroke database client's built-in local MCP server (mcp.stroke.click) to Claude Code, Codex, Claude Desktop, and Cursor so AI agents inspect schemas and query PostgreSQL, Cloudflare D1, MySQL, SQLite, MongoDB and more safely.",
      path: "/docs/mcp",
      ogType: "article",
      breadcrumbs: [
        { name: "Docs", path: "/docs" },
        { name: "MCP for agents", path: "/docs/mcp" },
      ],
      schema: [
        techArticle({
          headline: "Database MCP server for Claude Code, Codex, and Cursor",
          description:
            "Set up Stroke's local Model Context Protocol (MCP) server with per-connection access controls for PostgreSQL, Cloudflare D1, MySQL, SQLite, MongoDB, and Redis.",
          path: "/docs/mcp",
          keywords:
            "database MCP server, mcp.stroke.click, Claude Code database MCP, Cursor MCP PostgreSQL, Codex MCP database, Cloudflare D1 MCP",
        }),
        faqPage(MCP_FAQS),
        ORGANIZATION,
      ],
    }),
  component: McpPage,
});

const CLI_COMMANDS = [
  { name: "Claude Code", code: "claude mcp add --transport http stroke http://127.0.0.1:4319/mcp" },
  { name: "Codex", code: "codex mcp add stroke --url http://127.0.0.1:4319/mcp" },
];

const CLAUDE_CONFIG = `{
  "mcpServers": {
    "stroke": {
      "url": "http://127.0.0.1:4319/mcp"
    }
  }
}`;

const CLAUDE_CONFIG_PATHS = [
  { os: "macOS", path: "~/Library/Application Support/Claude/claude_desktop_config.json" },
  { os: "Windows", path: "%APPDATA%\\Claude\\claude_desktop_config.json" },
];

function slug(title: string) {
  return title
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-|-$/g, "");
}

const SECTIONS = [
  "Turn on the MCP server",
  "Connect Claude Desktop",
  "Connect Cursor and others",
  "What agents can do",
  "Staying in control",
];

function Section({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={slug(title)}
      className="scroll-mt-24 border-t border-border pt-10 first:border-t-0 first:pt-0"
    >
      <p className="font-mono text-[12px] text-faint tabular-nums">{number}</p>
      <h2 className="mt-2 text-[1.75rem]">{title}</h2>
      <div className="mt-4 space-y-4 text-base leading-[1.7] text-pretty text-soft [&_:not(pre)>code]:rounded-[5px] [&_:not(pre)>code]:border [&_:not(pre)>code]:border-ink/[0.07] [&_:not(pre)>code]:bg-ink/[0.045] [&_:not(pre)>code]:px-[0.35em] [&_:not(pre)>code]:py-px [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.84em] [&_:not(pre)>code]:text-foreground [&_a]:text-foreground [&_a]:underline [&_a]:decoration-ink/25 [&_a]:underline-offset-[3px] [&_a]:transition-colors [&_a:hover]:decoration-ink/70 [&_strong]:font-[560] [&_strong]:text-foreground">
        {children}
      </div>
    </section>
  );
}

function McpPage() {
  return (
    <PageShell>
      <PageHeader
        align="start"
        title="MCP for agents"
        description="Stroke ships a built-in MCP (Model Context Protocol) server. Point an agent at it and it can read your schema and run queries against a database you already trust, with the connection and credentials staying on your machine."
      />
      <PageBody
        aside={
          <div className="space-y-10">
            <DocsNav />
            <SideNav
              title="On this page"
              items={SECTIONS.map((t) => ({ label: t, hash: slug(t) }))}
            />
          </div>
        }
      >
        <div className="max-w-[42rem] space-y-10">
          <Section number="01" title="Turn on the MCP server">
            <p>
              Open <strong>Stroke → MCP</strong>, pick the connection you want to expose, and toggle
              the server on. Stroke serves MCP locally and shows the exact endpoint plus a
              copy-ready config for each client. Nothing is exposed to the network beyond your
              machine.
            </p>
          </Section>

          <Section number="02" title="Connect Claude Desktop">
            <p>
              For <strong>Claude Code</strong> or <strong>Codex</strong>, register Stroke's local
              MCP server directly from your terminal:
            </p>
            <div className="mt-4">
              <Code label="CLI" files={CLI_COMMANDS} />
            </div>
            <p className="pt-2">
              For <strong>Claude Desktop</strong>, add Stroke to Claude's MCP config, then restart
              Claude. Use the snippet Stroke gives you (the port may differ); it looks like this:
            </p>
            <div className="mt-6">
              <Code
                label="Config"
                files={[{ name: "claude_desktop_config.json", code: CLAUDE_CONFIG }]}
              />
            </div>
            <p className="pt-2">The config file lives at:</p>
            <dl>
              {CLAUDE_CONFIG_PATHS.map((row) => (
                <div key={row.os} className="flex items-center gap-3">
                  <dt className="w-16 shrink-0 text-[13px] text-muted-foreground">{row.os}</dt>
                  <dd className="min-w-0 flex-1 py-1.5 font-mono text-[12.5px] leading-relaxed break-all text-soft">
                    {row.path}
                  </dd>
                  <CopyButton text={row.path} label={`Copy the ${row.os} path`} />
                </div>
              ))}
            </dl>
            <p className="pt-2">
              After restarting, Claude lists <strong>stroke</strong> under its tools and can start
              querying.
            </p>
          </Section>

          <Section number="03" title="Connect Cursor and others">
            <p>
              In Cursor, open <strong>Settings → MCP → Add server</strong> and paste the same
              endpoint, or drop it into a project's <code>.cursor/mcp.json</code>. Any
              MCP-compatible client works the same way: point it at the URL Stroke shows and reload.
            </p>
          </Section>

          <Section number="04" title="What agents can do">
            <p>
              Once connected, an agent can inspect tables, columns, indexes, and relationships, then
              run read queries to answer questions or draft SQL for you. It works against the live
              schema, so answers reflect your actual database, not a guess.
            </p>
          </Section>

          <Section number="05" title="Staying in control">
            <p>
              The MCP server only runs while Stroke is open and you've enabled it for a connection.
              Turn it off any time from the same panel. Because everything runs locally, your
              credentials and query results never leave your device. See the{" "}
              <Link to="/privacy">Privacy Policy</Link> for the full picture.
            </p>
            <div className="mt-6 divide-y divide-border border-y border-border">
              {MCP_FAQS.map((item, i) => (
                <details key={item.q} className="group" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-[16px] font-medium tracking-[-0.01em] text-foreground transition-colors hover:text-soft [&::-webkit-details-marker]:hidden">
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
          </Section>
        </div>

        <div className="max-w-[42rem]">
          <NextLinks>
            <Link to="/docs">← Getting started</Link>
            <PageLink to="/skill">The skill for agents →</PageLink>
            <Link to="/docs/skills">Custom AI skills →</Link>
            <Link to="/blog/$slug" params={{ slug: "give-ai-agents-database-access" }}>
              Giving an agent access safely →
            </Link>
            <Link to="/features">All features →</Link>
            <Link to="/download">Download →</Link>
          </NextLinks>
        </div>
      </PageBody>
    </PageShell>
  );
}
