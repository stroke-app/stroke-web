import { createFileRoute } from "@tanstack/react-router";

/**
 * POST /api/telemetry
 *
 * Stroke no longer collects telemetry. Versions before the open-source release
 * still post usage counts here; they are accepted and discarded, unread, so
 * those apps never see an error or retry. Nothing is stored.
 */
export const Route = createFileRoute("/api/telemetry")({
  server: {
    handlers: {
      POST: async () => new Response(null, { status: 204 }),
    },
  },
});
