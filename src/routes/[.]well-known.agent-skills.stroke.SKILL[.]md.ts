import { createFileRoute } from "@tanstack/react-router";

import { skillResponse } from "#/lib/skill";

export const Route = createFileRoute("/.well-known/agent-skills/stroke/SKILL.md")({
  server: { handlers: { GET: () => skillResponse() } },
});
