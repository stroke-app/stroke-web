import { createFileRoute, Link } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";

import { DocsNav, NextLinks, PageBody, PageHeader, PageShell, SideNav } from "#/components/page";
import { PageLink } from "#/components/page-link";
import { faqPage, ORGANIZATION, seo, techArticle } from "#/lib/seo";

const SKILLS_FAQS: { q: string; a: string }[] = [
  {
    q: "What are AI Skills in Stroke?",
    a: "Skills are Markdown instructions that shape how Stroke's built-in AI assistant works on your database. Built-in skills load automatically for SQL design, operations, Mermaid ER diagrams, and charts; custom skills you add apply to every request so the assistant follows your schema conventions and safety rules.",
  },
  {
    q: "How do I write a custom SKILL.md file for Stroke?",
    a: "Create a Markdown file with optional YAML frontmatter containing name and description, followed by plain instructions (naming conventions, soft-delete rules, timezone assumptions, business metric definitions, or query guardrails). Import it from AI Chat → Settings → Skills.",
  },
  {
    q: "Which databases do Stroke's built-in AI skills support?",
    a: "Built-in skills adapt to your active engine — including PostgreSQL, MySQL, MariaDB, SQLite, Cloudflare D1, Turso / libSQL, CockroachDB, and more — providing dialect-specific SQL patterns, schema inspection queries, and operational checks.",
  },
  {
    q: "Can external coding agents like Claude Code, Codex, and Cursor read my database context too?",
    a: "Yes. Connect Claude Code, Codex, or Cursor to Stroke's local MCP server (http://127.0.0.1:4319/mcp), or mount stroke-studio / createReference in your backend to expose /llms.txt, /reference.md, /schema.sql, and a read-only /mcp server.",
  },
];

export const Route = createFileRoute("/docs/skills")({
  head: () =>
    seo({
      title: "AI skills for databases · Stroke docs",
      description:
        "Use built-in and custom Markdown AI skills (SKILL.md) in Stroke so the database assistant follows your schema conventions, SQL dialect, safety rules, and business metrics across PostgreSQL, Cloudflare D1, MySQL, SQLite, and more.",
      path: "/docs/skills",
      ogType: "article",
      breadcrumbs: [
        { name: "Docs", path: "/docs" },
        { name: "AI skills", path: "/docs/skills" },
      ],
      schema: [
        techArticle({
          headline: "AI skills for databases in Stroke",
          description:
            "How built-in and custom Markdown skills guide Stroke's AI assistant and pair with MCP and Studio SDK llms.txt for Claude Code, Codex, and Cursor.",
          path: "/docs/skills",
          keywords:
            "AI database skills, SKILL.md, database AI assistant, SQL agent skills, MCP database context, llms.txt database reference, PostgreSQL AI, Cloudflare D1 AI",
        }),
        faqPage(SKILLS_FAQS),
        ORGANIZATION,
      ],
    }),
  component: SkillsPage,
});

function slug(title: string) {
  return title
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-|-$/g, "");
}

const SECTIONS = [
  "How skills work",
  "Built-in skills",
  "Write a custom skill",
  "Skills + MCP + Studio SDK",
  "Frequently asked questions",
];

const EXAMPLE_SKILL = `---
name: Billing & Revenue Rules
description: Conventions for querying orders, refunds, and MRR
---

- All money columns (*_cents) are stored in integer USD cents. Always divide by 100.0 when presenting totals.
- Soft-deleted rows have deleted_at IS NOT NULL; exclude them by default unless asked for archived records.
- Timestamps are stored in UTC. Group daily revenue by UTC date unless a timezone is requested.
- Never run UPDATE or DELETE on invoices or ledger_entries.`;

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
      <div className="mt-4 space-y-4 text-base leading-[1.7] text-pretty text-soft [&_:not(pre)>code]:rounded-[5px] [&_:not(pre)>code]:border [&_:not(pre)>code]:border-ink/[0.07] [&_:not(pre)>code]:bg-ink/[0.045] [&_:not(pre)>code]:px-[0.35em] [&_:not(pre)>code]:py-px [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.84em] [&_:not(pre)>code]:text-foreground [&_a]:text-foreground [&_a]:underline [&_a]:decoration-ink/25 [&_a]:underline-offset-[3px] [&_a]:transition-colors [&_a:hover]:decoration-ink/70 [&_li]:ms-5 [&_li]:list-disc [&_strong]:font-[560] [&_strong]:text-foreground">
        {children}
      </div>
    </section>
  );
}

function SkillsPage() {
  return (
    <PageShell>
      <PageHeader
        align="start"
        eyebrow="Docs"
        title="AI skills for your database"
        description="Know-how the assistant reads before it writes a single query. Built-in skills load automatically for your engine and task; custom Markdown skills teach it your schema conventions, metrics, and guardrails."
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
          <Section number="01" title="How skills work">
            <p>
              Every real database has tribal knowledge that isn't obvious from table names alone:
              which status values count as active revenue, which columns hold cents instead of
              dollars, how soft deletes work, or which tables are append-only ledgers.
            </p>
            <p>
              In Stroke, <strong>Skills</strong> are plain Markdown files loaded into the AI
              assistant alongside your live schema. Built-in skills activate automatically when your
              question calls for them, while your custom skills apply to every turn so you never
              have to repeat the same context.
            </p>
          </Section>

          <Section number="02" title="Built-in skills">
            <p>
              Stroke ships with focused skills that load on demand based on your question and
              connected engine:
            </p>
            <ul className="space-y-2">
              <li>
                <strong>Dialect &amp; schema design:</strong> engine-specific SQL patterns, types,
                and schema inspection for{" "}
                <Link to="/databases/$engine" params={{ engine: "postgresql" }}>
                  PostgreSQL
                </Link>
                ,{" "}
                <Link to="/databases/$engine" params={{ engine: "mysql" }}>
                  MySQL / MariaDB
                </Link>
                , and SQLite (including{" "}
                <Link to="/databases/$engine" params={{ engine: "cloudflare-d1" }}>
                  Cloudflare D1
                </Link>{" "}
                and{" "}
                <Link to="/databases/$engine" params={{ engine: "turso" }}>
                  Turso / libSQL
                </Link>
                ).
              </li>
              <li>
                <strong>Operations &amp; performance:</strong> slow-query checks, index usage,
                bloat, locks, and server diagnostics tailored to Postgres, CockroachDB, MySQL, and
                SQLite.
              </li>
              <li>
                <strong>Schema &amp; ER diagrams:</strong> generates accurate Mermaid diagrams from
                real primary and foreign key metadata rather than guessing relationships.
              </li>
              <li>
                <strong>Charts &amp; visual answers:</strong> formats analytical results directly
                into inline bar, line, area, and pie charts.
              </li>
            </ul>
          </Section>

          <Section number="03" title="Write a custom skill">
            <p>
              Open <strong>AI Chat → Settings → Skills</strong> to create a skill in the editor or
              import any <code>.md</code> file. Optional YAML frontmatter sets its <code>name</code>{" "}
              and <code>description</code> (otherwise the filename or first heading is used):
            </p>
            <figure className="keep-dark dark mt-4 overflow-hidden rounded-[24px] bg-[#0b0c0d] shadow-[0_1px_0_0_color-mix(in_srgb,var(--ink)_4%,transparent)_inset]">
              <figcaption className="flex h-10 items-center border-b border-border px-4 font-mono text-[12px] text-muted-foreground">
                billing-rules.md
              </figcaption>
              <pre className="overflow-x-auto px-4 py-4 font-mono text-[13px] leading-[1.7] text-soft">
                <code>{EXAMPLE_SKILL}</code>
              </pre>
            </figure>
            <p>
              Custom skills stay local on your machine and work with the free built-in AI tier, your
              own OpenAI-compatible API key, GitHub Copilot, or local models through Ollama and LM
              Studio.
            </p>
          </Section>

          <Section number="04" title="Skills + MCP + Studio SDK">
            <p>
              Stroke connects the same database knowledge to external coding agents — Claude Code,
              Codex, Cursor, and VS Code — through three complementary layers:
            </p>
            <ul className="space-y-2">
              <li>
                <strong>Desktop MCP server:</strong> run Stroke locally and connect your agent to{" "}
                <code>http://127.0.0.1:4319/mcp</code> with per-connection access levels (read-only,
                read/write, schema, or full). See <Link to="/docs/mcp">MCP for agents</Link>.
              </li>
              <li>
                <strong>Web Studio CLI MCP:</strong> run <code>npx -y strokedb mcp</code> in any
                project folder to let agents query and open visual links in{" "}
                <Link to="/studio">Stroke Web Studio</Link>.
              </li>
              <li>
                <strong>Studio SDK &amp; Database Reference:</strong> mount{" "}
                <code>createStudio</code> or <code>createReference</code> from{" "}
                <Link to="/sdk">stroke-studio</Link> to publish <code>/llms.txt</code>,{" "}
                <code>/reference.md</code>, <code>/schema.sql</code>, and a read-only{" "}
                <code>/mcp</code> endpoint straight from your backend. See{" "}
                <Link to="/docs/sdk/$slug" params={{ slug: "agents" }}>
                  SDK agents &amp; MCP docs
                </Link>
                .
              </li>
            </ul>
          </Section>

          <Section number="05" title="Frequently asked questions">
            <div className="divide-y divide-border border-y border-border">
              {SKILLS_FAQS.map((item, i) => (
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
            <PageLink to="/skill">Stroke agent skill (skill.stroke.click) →</PageLink>
            <Link to="/docs/mcp">MCP for agents →</Link>
            <Link to="/docs/sdk/$slug" params={{ slug: "agents" }}>
              Studio SDK agents &amp; llms.txt →
            </Link>
            <Link to="/features">All features →</Link>
            <Link to="/download">Download Stroke →</Link>
          </NextLinks>
        </div>
      </PageBody>
    </PageShell>
  );
}
