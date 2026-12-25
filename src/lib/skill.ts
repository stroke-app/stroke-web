import text from "#/content/skill/SKILL.md?raw";
import { SITE_URL } from "#/lib/seo";

/**
 * The Stroke skill: one file that tells an AI agent how to open, share, query
 * and embed a database. The same file is `skills/stroke/SKILL.md` in the app's
 * repository. Here it is served where agents look for a site's skills
 * (/.well-known/agent-skills, the Agent Skills discovery format) and at
 * /skill.md.
 */
export const SKILL_MD = text;
export const SKILL_PATH = "/.well-known/agent-skills/stroke/SKILL.md";
export const SKILL_INSTALL = `npx skills add ${SITE_URL}`;

const field = (name: string) => new RegExp(`^${name}: (.*)$`, "m").exec(text)![1]!;

/** The index of skills this site has. The digest is of the exact bytes served. */
export async function skillIndex() {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  const hex = [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return {
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: [
      {
        name: field("name"),
        type: "skill-md",
        description: field("description"),
        url: SKILL_PATH,
        digest: `sha256:${hex}`,
      },
    ],
  };
}

export const skillResponse = () =>
  new Response(text, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "Access-Control-Allow-Origin": "*",
      Link: `<${SITE_URL}/skill>; rel="canonical"`,
    },
  });
