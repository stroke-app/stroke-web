import { createFileRoute } from "@tanstack/react-router";

import { skillResponse } from "#/lib/skill";

export const Route = createFileRoute("/skill.md")({
  server: { handlers: { GET: () => skillResponse() } },
});
