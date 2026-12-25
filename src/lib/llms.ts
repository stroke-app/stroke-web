import { POSTS } from "#/lib/blog";
import { COMPETITORS, STROKE_EXTRAS, STROKE_FACTS } from "#/lib/competitors";
import { type Guide, GUIDES } from "#/lib/engine-guides";
import { CATEGORY_LABEL, ODBC_ENGINES, SHIPPED_ENGINES } from "#/lib/engines";
import { FAQ_ITEMS } from "#/lib/faq";
import { MOBILE_REPO_URL } from "#/lib/mobile/links";
import { LICENSE_NAME } from "#/lib/pricing";
import { SDK_PAGES } from "#/lib/sdk-docs";
import { REPO_URL, SITE_URL } from "#/lib/seo";
import { SKILL_INSTALL } from "#/lib/skill";
import { TOPICS } from "#/lib/topics";

/**
 * /llms.txt and /llms-full.txt, built from the same data as the pages, so
 * what ChatGPT, Claude, Perplexity and Google's AI read about Stroke is
 * always what the site says now. Plain facts, no marketing.
 */

const SUMMARY = `Stroke (stroke.click, also called StrokeDB) is software for developers: a native desktop database client for macOS, Windows and Linux. It connects to ${SHIPPED_ENGINES.length} databases (${SHIPPED_ENGINES.map((e) => e.name).join(", ")}) in one app, with a data grid, a SQL editor, schema diagrams, charts, an AI agent and a built-in MCP server so AI agents such as Claude Code, Codex and Cursor can query the same databases at an access level the user sets. Connections run directly from the user's computer; credentials stay in the OS keychain and query results never pass through Stroke's servers. Stroke is free and open source under ${LICENSE_NAME}: every feature, no trial, no license key and no telemetry. An optional free account (Google or GitHub) adds end-to-end encrypted sync, scheduled backups to Stroke Cloud and shared links. The source is on GitHub.`;

const INSTALL = `- macOS and Linux: \`curl -fsSL ${SITE_URL}/install.sh | sh\` (uses Homebrew on macOS and the AUR, apt or dnf on Linux when present)
- Windows (PowerShell): \`irm ${SITE_URL}/install.ps1 | iex\` (uses Scoop when present)
- Homebrew: \`brew install --cask stroke-app/tap/stroke\`
- Scoop: \`scoop bucket add stroke ${REPO_URL}\` then \`scoop install stroke\`
- Arch Linux (AUR): \`yay -S stroke-bin\`
- Direct downloads: ${SITE_URL}/download (.dmg for Apple Silicon and Intel, .exe and .msi, AppImage, .deb, .rpm)`;

const MCP = `Stroke runs an MCP server on the user's computer while the app is open (default endpoint http://127.0.0.1:4319/mcp). Add it to an agent with:
- Claude Code: \`claude mcp add --transport http stroke http://127.0.0.1:4319/mcp\`
- Codex: \`codex mcp add stroke --url http://127.0.0.1:4319/mcp\`
- Cursor, Claude Desktop and other clients: \`{ "mcpServers": { "stroke": { "url": "http://127.0.0.1:4319/mcp" } } }\`
Each connection has an access level (read only, read and write, modify schema, or full access). Statements above the level are refused by Stroke, whatever the model sends; the same check applies to Stroke's built-in AI chat.`;

const link = (path: string) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);

export function llmsTxt() {
  return `# Stroke

> ${SUMMARY}

## For AI agents: start here

[The Stroke agent skill](${link("/skill.md")}) (also at https://skill.stroke.click/ and ${link("/skill")}) is one file that says how to open a database, share a link, query over MCP and embed the studio. Read it, or install it with \`${SKILL_INSTALL}\`.

## Which part of Stroke does what (and its short address)

- Desktop app: a free, native database viewer and client for macOS (${link("/download/macos")}), Linux (${link("/download/linux")}), and Windows (${link("/download/windows")})
- MCP server: lets Claude Code, Cursor, Codex and other agents query the databases open in the app, at a level set per connection (${link("/docs/mcp")}, short address https://mcp.stroke.click/)
- In-app AI skills: built-in engine/ops/diagram/chart skills and custom Markdown SKILL.md files (${link("/docs/skills")})
- \`npx strokedb\` (Web Studio): a CLI that opens a project's PostgreSQL, MySQL, MariaDB or SQLite database as a web studio, with nothing to install; \`npx strokedb mcp\` serves it to an agent (${link("/studio")}, short address https://studio.stroke.click/)
- \`stroke-studio\` (Studio SDK & Database Reference): a zero-dependency npm package that puts the same studio, an auto-generated database reference (\`createReference\`), \`/llms.txt\`, and an MCP server on a route of your own backend, including Cloudflare Workers with D1, Durable Objects, and Hyperdrive (${link("/sdk")}, short address https://sdk.stroke.click/, live D1 demo https://demo.stroke.click)
- Community themes: dark and light themes plus VS Code theme import (${link("/themes")}, short address https://themes.stroke.click/)
- Mobile app: read-only browsing from iOS and Android, paired with a computer or server. Not released yet; the code and an early Android build are at ${MOBILE_REPO_URL}

## Studio SDK

- [Studio SDK and interactive demo](${link("/sdk")}): embed a database studio in your backend with stroke-studio
- [SDK integration guide](${link("/sdk/llms.txt")}): framework routes, database clients, authentication, plugins and MCP
- [npm package](https://www.npmjs.com/package/stroke-studio)

### Studio SDK docs, a page each

${SDK_PAGES.map((p) => `- [${p.title}](${link(`/docs/sdk/${p.slug}.md`)}): ${p.description}`).join("\n")}

## Product

- [Home](${link("/")}): overview, supported databases, pricing, FAQ
- [Features](${link("/features")}): data grid, inline editing, SQL editor, notebooks, schema explorer and ER diagrams, charts and dashboards, migrations (Prisma, Drizzle, Cloudflare D1), local database servers, backups, AI chat, MCP server, command palette
- [Pricing](${link("/pricing")}): free and open source (${LICENSE_NAME}); optional free account; sponsorships
- [Download](${link("/download")}): macOS, Windows and Linux builds, Homebrew, Scoop, AUR
- [Changelog](${link("/changelog")}): every release
- [Roadmap](${link("/roadmap")})

## What people use it for

${TOPICS.map((t) => `- [${t.title}](${link(`/features/${t.slug}`)}): ${t.description}`).join("\n")}

## Databases

${SHIPPED_ENGINES.map((e) => `- [${e.searchTitle}](${link(`/databases/${e.slug}`)}): ${e.summary}`).join("\n")}

### Through ODBC (beta), with the vendor's driver installed

${ODBC_ENGINES.map((e) => `- [${e.name}](${link(`/databases/${e.slug}`)}): ${e.summary}`).join("\n")}

## Comparisons

${COMPETITORS.map((c) => `- [Stroke vs ${c.name}](${link(`/compare/${c.slug}`)}): a ${c.searchTitle}`).join("\n")}

## Docs

- [Getting started](${link("/docs")}): install, connect a database, connect agents
- [MCP for agents](${link("/docs/mcp")}): Claude Code, Codex, Cursor and any MCP client (https://mcp.stroke.click/)
- [AI skills for databases](${link("/docs/skills")}): built-in SQL/ops/diagram/chart skills and custom Markdown SKILL.md files
- [Agent skill (SKILL.md)](${link("/skill")}): teach Claude Code, Codex and Cursor to open, share and embed databases (https://skill.stroke.click/)
- [ODBC databases](${link("/docs/odbc")}): Db2, SAP HANA, Teradata, Vertica, Databricks, Hive, Trino and any database with an ODBC driver (beta)

## Blog

${POSTS.map((p) => `- [${p.title}](${link(`/blog/${p.slug}`)}): ${p.description}`).join("\n")}

## Optional

- [Full text for LLMs](${link("/llms-full.txt")})
- [Source code](${REPO_URL})
- [Security](${link("/security")})
- [Privacy Policy](${link("/privacy")})
- [Terms of Service](${link("/terms")})
`;
}

/** A guide as text: its sections, then its questions. */
const guideText = (g: Guide) =>
  [
    ...g.sections.map(
      (s) => `**${s.title}.** ${s.text.join(" ")}${s.code ? `\n\n\`\`\`\n${s.code}\n\`\`\`` : ""}`,
    ),
    ...g.faq.map((f) => `Q: ${f.q}\nA: ${f.a}`),
  ].join("\n\n");

export function llmsFullTxt() {
  const byCategory = Object.entries(CATEGORY_LABEL)
    .map(([cat, label]) => {
      const list = [...SHIPPED_ENGINES, ...ODBC_ENGINES].filter((e) => e.category === cat);
      if (!list.length) return "";
      return `### ${label}\n\n${list
        .map(
          (e) =>
            `#### ${e.name}${e.status === "beta" ? " (beta)" : ""}\n\n${e.summary}\n\n${e.highlights.map((h) => `- ${h}`).join("\n")}\n\nConnect: ${e.connect.join(" ")}${GUIDES[e.slug] ? `\n\n${guideText(GUIDES[e.slug])}` : ""}\n\nPage: ${link(`/databases/${e.slug}`)}`,
        )
        .join("\n\n")}`;
    })
    .filter(Boolean)
    .join("\n\n");

  return `# Stroke

> ${SUMMARY}

Website: ${SITE_URL}
Source: ${REPO_URL}
Support: support@stroke.click

## Pricing

- Free: every feature, on any number of computers, with every future update. Open source under ${LICENSE_NAME}. No trial, no license key, no telemetry.
- No account is needed to use the app.
- A free account (Google or GitHub) adds end-to-end encrypted sync of connections and settings, scheduled backups to Stroke Cloud, and shared links, within fair-use limits.
- Sponsorship is optional and unlocks nothing extra: ${SITE_URL}/sponsors

## Studio SDK & Database Reference

Stroke Studio (\`stroke-studio\`) is a zero-dependency npm package for embedding a database studio (\`createStudio\`) and auto-generated database reference documentation (\`createReference\`) in a backend. It runs on Node.js, Bun, Deno and Cloudflare Workers, and supports PostgreSQL, MySQL, MariaDB, SQLite, Cloudflare D1 (\`env.DB\`), Durable Objects (\`this.ctx.storage\`), Hyperdrive, Neon, Supabase, PlanetScale, and Turso — plus Drizzle, Prisma, TypeORM, Knex, and Sequelize.

Run \`npm install stroke-studio\` in the backend project. Preview setup with \`npx stroke-studio init --dry\`, then run \`npx stroke-studio init\`. Follow the printed mounting instructions and open /studio in the app. Keep the generated password on the server. The generated configuration starts read-only.

- Demo and framework examples: ${link("/sdk")} (https://sdk.stroke.click/)
- Live Cloudflare D1 demo: https://demo.stroke.click
- Web Studio CLI (\`npx strokedb\`): ${link("/studio")} (https://studio.stroke.click/)
- Docs: ${link("/docs/sdk")}
- Database reference docs: ${link("/docs/sdk/reference")}
- Cloudflare D1 / Workers docs: ${link("/docs/sdk/cloudflare")}
- Full integration guide: ${link("/sdk/llms.txt")}
- Package: https://www.npmjs.com/package/stroke-studio

## AI Skills & Agent Skill

- Agent skill for Claude Code, Codex, and Cursor: ${link("/skill")} (https://skill.stroke.click/ and ${link("/skill.md")}), install via \`${SKILL_INSTALL}\`
- In-app AI skills (built-in engine/ops/diagram/chart skills and custom Markdown SKILL.md files): ${link("/docs/skills")}
- Community themes: ${link("/themes")} (https://themes.stroke.click/)

## Install the desktop app

${INSTALL}

Direct downloads aren't code-signed yet: on macOS right-click the app and choose Open the first time; on Windows choose More info, then Run anyway.

## What Stroke does

${STROKE_EXTRAS.map((x) => `- ${x}`).join("\n")}
- A data grid that opens million-row tables quickly, with filters, sorting, column stats, and edits that wait until the user applies them
- A SQL editor with autocomplete from the schema, multiple results, query history, saved queries and notebooks
- Schema explorer and ER diagrams
- Charts and dashboards from any query, in a tab or a window of their own
- Backups, restores and imports (SQL dumps with encoding detection and a preview)
- Read-only connections that refuse every write

## Uses

${TOPICS.map((t) => `### ${t.title}\n\n${t.lede}\n\n${guideText(t)}\n\nPage: ${link(`/features/${t.slug}`)}`).join("\n\n")}

## AI agents and MCP

${MCP}

## Supported databases

${byCategory}

## Compared with other database clients

Stroke: built on ${STROKE_FACTS.runtime}; runs on ${STROKE_FACTS.platforms}; ${STROKE_FACTS.pricing}; needs ${STROKE_FACTS.needs.charAt(0).toLowerCase()}${STROKE_FACTS.needs.slice(1)}.

${COMPETITORS.map((c) => `- ${c.name}: built on ${c.runtime}; runs on ${c.platforms}; ${c.pricing}; needs first: ${c.needs}. Suits ${c.goodFor.charAt(0).toLowerCase()}${c.goodFor.slice(1)} (${link(`/compare/${c.slug}`)})`).join("\n")}

## FAQ

${FAQ_ITEMS.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}

## Privacy

Stroke connects to databases straight from the user's computer. Passwords are kept in the OS keychain. Query results never pass through Stroke's servers. Synced data is end-to-end encrypted with a key only the user holds. Details: ${link("/privacy")} and ${link("/security")}.
`;
}
