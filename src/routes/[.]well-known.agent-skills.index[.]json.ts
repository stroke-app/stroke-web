import { createFileRoute } from "@tanstack/react-router";

import { skillIndex } from "#/lib/skill";

export const Route = createFileRoute("/.well-known/agent-skills/index.json")({
  server: {
    handlers: {
      GET: async () =>
        Response.json(await skillIndex(), {
          headers: { "Cache-Control": "public, max-age=300", "Access-Control-Allow-Origin": "*" },
        }),
    },
  },
});
