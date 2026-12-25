import { createFileRoute, Link } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";

import { CopyCommand, CopyLine } from "#/components/copy-command";
import { Lead, LINK, PageHeader, PageShell, Section, SectionIntro } from "#/components/page";
import { PageLink } from "#/components/page-link";
import { faqPage, LICENSE_URL, ORGANIZATION, REPO_URL, seo, SITE_URL } from "#/lib/seo";
import { SKILL_INSTALL } from "#/lib/skill";

const SKILL_FAQS: { q: string; a: string }[] = [
  {
    q: "How do I install the Stroke agent skill?",
    a: `Run ${SKILL_INSTALL} in your terminal, or drop ${SITE_URL}/skill.md into ~/.claude/skills/stroke/SKILL.md. It works with Claude Code, Codex, Cursor, and any agent that reads SKILL.md files.`,
  },
  {
    q: "What can my coding agent do once it has the Stroke skill?",
    a: "It knows how to open your project's database in Stroke Web Studio (npx strokedb), share an end-to-end encrypted read-only link (--share), query tables safely over MCP (npx -y strokedb mcp or desktop MCP), and embed stroke-studio + database reference docs in your backend.",
  },
  {
    q: "Is the Stroke agent skill safe to use with production databases?",
    a: "Yes. The skill instructs the agent to stay read-only by default, ask before creating any shared link, and never print connection strings into chat. Stroke's MCP server and Web Studio enforce read-only transactions at the database level.",
  },
  {
    q: "Can I also write custom AI skills inside the Stroke desktop app?",
    a: "Yes. In the Stroke desktop app, open AI Chat → Settings → Skills to add custom Markdown SKILL.md files with your own schema conventions, metric definitions, and guardrails.",
  },
];

export const Route = createFileRoute("/skill")({
  head: () =>
    seo({
      title: "Database skill for Claude Code, Cursor and Codex · Stroke",
      description:
        "A free, open-source agent skill (skill.stroke.click / stroke.click/skill). Teaches Claude Code, Codex, and Cursor to open your project's database, share encrypted links, query over MCP, and embed stroke-studio.",
      path: "/skill",
      alternateMarkdown: "/skill.md",
      breadcrumbs: [{ name: "Agent skill", path: "/skill" }],
      schema: [
        {
          "@type": "SoftwareSourceCode",
          "@id": `${SITE_URL}/skill#skill`,
          name: "Stroke Agent Skill (SKILL.md)",
          description:
            "Open-source Agent Skills file teaching Claude Code, Codex, and Cursor to open databases, share encrypted links, query over MCP, and mount stroke-studio.",
          url: `${SITE_URL}/skill`,
          codeRepository: `${REPO_URL}/tree/nightly/skills/stroke`,
          license: LICENSE_URL,
          programmingLanguage: "Markdown",
          author: { "@id": `${SITE_URL}/#organization` },
        },
        {
          "@type": "HowTo",
          name: "Install the Stroke database skill for Claude Code, Codex, or Cursor",
          description:
            "Add the Stroke SKILL.md file so your coding agent can inspect, share, and query your databases safely.",
          step: [
            {
              "@type": "HowToStep",
              position: 1,
              name: "Install the skill",
              text: `Run ${SKILL_INSTALL}, or download ${SITE_URL}/skill.md to ~/.claude/skills/stroke/SKILL.md.`,
            },
            {
              "@type": "HowToStep",
              position: 2,
              name: "Ask your agent about your database",
              text: "Ask it to show a table in the browser, share an encrypted read-only link, inspect rows over MCP, or mount stroke-studio in your backend.",
            },
          ],
        },
        faqPage(SKILL_FAQS),
        ORGANIZATION,
      ],
    }),
  component: SkillPage,
});

const ASK: [string, string][] = [
  ["“Show me the orders table.”", "It opens your database in the browser, on that table."],
  ["“Send me a link to this database.”", "You get an encrypted, read-only link for any device."],
  ["“Why did signups drop on Monday?”", "It reads the tables over MCP and answers from the rows."],
  ["“Add a database page to my app.”", "It mounts the studio in your backend, behind a password."],
];

function SkillPage() {
  return (
    <PageShell>
      <PageHeader
        title="Teach your agent Stroke"
        description="One small file. With it, your agent can open your database, share it, query it and put a studio in your app."
        actions={<CopyCommand command={SKILL_INSTALL} />}
        note="Claude Code, Codex, Cursor and other agents. Free, no account needed."
      />
      <Section inner="pt-0 md:pt-0">
        <dl className="mx-auto max-w-[46rem] space-y-8">
          <CopyLine
            label="Without installing"
            text={`Read ${SITE_URL}/skill.md and show me my database.`}
          />
          <CopyLine
            mono
            label="By hand"
            text={`mkdir -p ~/.claude/skills/stroke\ncurl -fsSL ${SITE_URL}/skill.md -o ~/.claude/skills/stroke/SKILL.md`}
          />
          <div className="grid gap-x-8 gap-y-1.5 text-[16px] sm:grid-cols-[11rem_minmax(0,1fr)]">
            <dt className="font-medium">What it says</dt>
            <dd>
              <a href="/skill.md" rel="alternate nofollow" type="text/markdown" className={LINK}>
                Read the file
              </a>
            </dd>
          </div>
        </dl>
      </Section>
      <Section inner="pt-0 md:pt-0">
        <SectionIntro title="Then ask." sub="It knows which part of Stroke to use." />
        <div className="mt-10 grid gap-x-10 gap-y-7 text-[16px] leading-[1.55] md:grid-cols-2">
          {ASK.map(([lead, rest]) => (
            <Lead key={lead} lead={lead}>
              {rest}
            </Lead>
          ))}
        </div>
      </Section>
      <Section inner="pt-0 md:pt-0">
        <SectionIntro title="It asks first." sub="Your data stays yours.">
          <p>
            The skill tells the agent to stay read-only, to ask before it shares a link, and to keep
            your connection string out of the chat. The tools are read-only too, unless you say
            otherwise. More on{" "}
            <PageLink to="/studio" className={LINK}>
              the web studio
            </PageLink>
            ,{" "}
            <PageLink to="/sdk" className={LINK}>
              the SDK
            </PageLink>
            ,{" "}
            <Link to="/docs/mcp" className={LINK}>
              MCP
            </Link>
            , and{" "}
            <Link to="/docs/skills" className={LINK}>
              custom in-app AI skills
            </Link>
            .
          </p>
        </SectionIntro>
      </Section>
      <Section inner="pt-0 md:pt-0">
        <div className="grid grid-cols-1 gap-8 border-t border-border pt-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
          <div>
            <SectionIntro title="Agent skill FAQ." />
            <p className="mt-3 text-[15px] text-muted-foreground">
              How the Stroke skill works with Claude Code, Codex, and Cursor.
            </p>
          </div>
          <div>
            {SKILL_FAQS.map((item, i) => (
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
