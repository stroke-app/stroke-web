import { createFileRoute, Link } from "@tanstack/react-router";

import { CopyCommand, CopyLine } from "#/components/copy-command";
import { Lead, LINK, PageHeader, PageShell, Section, SectionIntro } from "#/components/page";
import { PageLink } from "#/components/page-link";
import { seo, SITE_URL } from "#/lib/seo";
import { SKILL_INSTALL } from "#/lib/skill";

export const Route = createFileRoute("/skill")({
  head: () =>
    seo({
      title: "Database skill for Claude Code, Cursor and Codex · Stroke",
      description:
        "A free agent skill. It teaches a coding agent to open your project's database, share a link to it, query it over MCP and add a studio to your app.",
      path: "/skill",
      breadcrumbs: [{ name: "Agent skill", path: "/skill" }],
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
              <a href="/skill.md" className={LINK}>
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
            </PageLink>{" "}
            and{" "}
            <Link to="/docs/mcp" className={LINK}>
              MCP
            </Link>
            .
          </p>
        </SectionIntro>
      </Section>
    </PageShell>
  );
}
